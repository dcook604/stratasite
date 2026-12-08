import React from 'react';
import { useNavigate } from 'react-router-dom';
import { Loader2 } from 'lucide-react';
import Navbar from '@/components/layout/Navbar';
import Footer from '@/components/layout/Footer';
import PageHeader from '@/components/shared/PageHeader';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import { TurnstileCaptcha } from '@/components/ui/TurnstileCaptcha';
import { useToast } from '@/hooks/use-toast';
import { EV_SURVEY_SECTIONS, isVisible, optionsFor, cleanAnswers, type Answers, type Question } from '../../../server/utils/evSurvey.js';

// 16px+ inputs stop iOS Safari from zooming on focus
const inputClass = 'h-12 text-base';
const choiceClass = 'flex items-center gap-3 rounded-md border p-3 min-h-12 cursor-pointer text-base font-normal has-[[data-state=checked]]:border-primary has-[[data-state=checked]]:bg-muted';

const QuestionField = ({ question: q, answers, onChange }: { question: Question; answers: Answers; onChange: (value: string | string[]) => void }) => {
  const value = answers[q.id];
  const title = <>{q.label}{q.required && <span aria-hidden="true"> *</span>}</>;

  if (q.type === 'text') {
    const props = { id: q.id, maxLength: q.maxLength, value: (value as string) || '' };
    return (
      <div className="space-y-2">
        <Label htmlFor={q.id} className="text-base">{title}</Label>
        {q.multiline
          ? <Textarea {...props} className="text-base" rows={4} onChange={(e) => onChange(e.target.value)} />
          : <Input {...props} className={inputClass} onChange={(e) => onChange(e.target.value)} />}
      </div>
    );
  }

  const selected = (Array.isArray(value) ? value : []) as string[];
  const toggle = (option: string, checked: boolean) => {
    if (!checked) return onChange(selected.filter((o) => o !== option));
    if (option === q.exclusive) return onChange([option]);
    onChange([...selected.filter((o) => o !== q.exclusive), option]);
  };

  return (
    <fieldset id={q.id} className="space-y-2 min-w-0">
      <legend className="text-base font-medium mb-2">
        {title}
        {q.type === 'many' && <span className="font-normal text-on-surface-variant"> (select all that apply)</span>}
      </legend>
      {q.type === 'one' ? (
        <RadioGroup value={(value as string) || ''} onValueChange={onChange} required={q.required}>
          {optionsFor(q, answers).map((option, i) => (
            <Label key={option} htmlFor={`${q.id}-${i}`} className={choiceClass}>
              <RadioGroupItem id={`${q.id}-${i}`} value={option} />
              {option}
            </Label>
          ))}
        </RadioGroup>
      ) : (
        <div className="grid gap-2">
          {optionsFor(q, answers).map((option, i) => (
            <Label key={option} htmlFor={`${q.id}-${i}`} className={choiceClass}>
              <Checkbox id={`${q.id}-${i}`} checked={selected.includes(option)} onCheckedChange={(c) => toggle(option, c === true)} />
              {option}
            </Label>
          ))}
        </div>
      )}
    </fieldset>
  );
};

const EvSurvey = () => {
  const { toast } = useToast();
  const navigate = useNavigate();
  const [contact, setContact] = React.useState({ unitNumber: '', name: '', email: '' });
  const [answers, setAnswers] = React.useState<Answers>({});
  const [consent, setConsent] = React.useState(false);
  const [turnstileToken, setTurnstileToken] = React.useState<string | null>(null);
  const [captchaKey, setCaptchaKey] = React.useState(0);
  const [isSubmitting, setIsSubmitting] = React.useState(false);

  // The form is long on a phone, so take the person to whatever needs fixing
  const fail = (description: string, fieldId?: string) => {
    if (fieldId) document.getElementById(fieldId)?.scrollIntoView({ block: 'center' });
    toast({ title: 'Please check your survey', description, variant: 'destructive' });
  };

  const onSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!contact.unitNumber.trim()) return fail('Enter your unit number', 'unitNumber');
    if (!contact.name.trim()) return fail('Enter your name', 'name');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contact.email.trim())) return fail('Enter a valid email address', 'email');
    // Drops answers to questions that are now hidden, and checks required ones
    const cleaned = cleanAnswers(answers);
    if (cleaned.error) return fail(cleaned.error, cleaned.field);
    if (!consent) return fail('Tick the consent box to submit', 'consent');
    if (!turnstileToken) return fail('Complete the CAPTCHA verification');

    setIsSubmitting(true);
    try {
      const response = await fetch('/api/ev-survey', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...contact, answers: cleaned.answers, consent, turnstileToken }),
      });
      const result = await response.json().catch(() => ({}));
      if (!response.ok) throw new Error(result.error || 'Failed to submit');
      navigate('/form-acknowledgment', {
        state: {
          formType: 'ev-survey',
          formName: 'EV Charging Survey',
          submissionId: result.submissionId,
          message: 'Thank you. Your survey response has been recorded.',
          nextSteps: ['Council will use the responses for EV and electrical planning.'],
        },
      });
    } catch (error) {
      fail(error instanceof Error ? error.message : 'Failed to submit. Please try again.');
      // A Turnstile token can only be used once
      setTurnstileToken(null);
      setCaptchaKey((k) => k + 1);
    } finally {
      setIsSubmitting(false);
    }
  };

  const contactField = (id: keyof typeof contact, label: string, type: string, autoComplete: string, maxLength: number) => (
    <div className="space-y-2">
      <Label htmlFor={id} className="text-base">{label} *</Label>
      <Input id={id} type={type} autoComplete={autoComplete} maxLength={maxLength} className={inputClass}
        value={contact[id]} onChange={(e) => setContact({ ...contact, [id]: e.target.value })} />
    </div>
  );

  return (
    <div className="page-container">
      <Navbar />
      <div id="main-content" className="page-content" tabIndex={-1}>
        <PageHeader title="EV Charging Survey" description="Spectrum 4 – Strata Corporation BCS2611" />
        <div className="form-page-container max-w-2xl max-sm:px-3 max-sm:py-6">
          <Card>
            <CardContent className="pt-6 max-sm:px-4">
              <div className="space-y-3 mb-8">
                <p>We are planning for electric vehicle (EV) charging in our building and need to know what you want and what you would pay for. Please answer even if you don't drive an EV and never plan to.</p>
                <p>The survey takes about 5 minutes. Please complete one per strata lot. Answering does not commit you to anything or to any payment.</p>
                <p className="text-sm text-on-surface-variant">* Required</p>
              </div>
              <form onSubmit={onSubmit} noValidate className="space-y-8">
                {EV_SURVEY_SECTIONS.map((section, index) => {
                  const visible = section.questions.filter((q) => isVisible(q, answers));
                  if (!visible.length) return null;
                  return (
                    <section key={section.title} className="space-y-5">
                      <h2 className="text-xl font-semibold">{section.title}</h2>
                      {section.intro && <p className="text-sm text-on-surface-variant">{section.intro}</p>}
                      {index === 0 && (
                        <>
                          {contactField('unitNumber', 'Unit #', 'text', 'off', 20)}
                          {contactField('name', 'Name', 'text', 'name', 120)}
                          {contactField('email', 'Email', 'email', 'email', 254)}
                        </>
                      )}
                      {visible.map((q) => (
                        <QuestionField key={q.id} question={q} answers={answers}
                          onChange={(value) => setAnswers((a) => ({ ...a, [q.id]: value }))} />
                      ))}
                    </section>
                  );
                })}

                <div className="flex items-start gap-3 rounded-md border p-4 bg-muted/50">
                  <Checkbox id="consent" checked={consent} onCheckedChange={(c) => setConsent(c === true)} className="mt-1 h-5 w-5" />
                  <Label htmlFor="consent" className="text-sm font-normal leading-relaxed cursor-pointer">
                    I consent to Strata Corporation BCS2611 (Spectrum 4) collecting the information above and
                    using it only for EV charging and electrical planning. Results will be reported in summary form.
                  </Label>
                </div>

                <div className="flex justify-center">
                  <TurnstileCaptcha key={captchaKey} onSuccess={setTurnstileToken}
                    // The standard widget is 300px wide, too wide for the smallest phones
                    options={{ size: window.innerWidth < 360 ? 'compact' : 'flexible' }}
                    onError={() => setTurnstileToken(null)} onExpire={() => setTurnstileToken(null)} />
                </div>

                <Button type="submit" size="lg" className="w-full h-12 text-base" disabled={isSubmitting}>
                  {isSubmitting ? <><Loader2 className="mr-2 h-4 w-4 animate-spin" />Submitting…</> : 'Submit survey'}
                </Button>
              </form>
            </CardContent>
          </Card>
        </div>
      </div>
      <Footer />
    </div>
  );
};

export default EvSurvey;
