import React, { useMemo, useState } from 'react'
import { ArrowRight, Bell, BookOpen, ShieldCheck } from 'lucide-react'
import { Card, CardContent, Button, Dot } from '../components/UI'
import { useNavigate } from 'react-router-dom'

const Frame = ({ title, subtitle, children, step, total, onNext, nextText = 'Next', media }) => (
  <div className='flex flex-col min-h-[100svh]'>
    <div className='px-6 py-4 text-center'>
      {title && <div className='text-slate-300 text-xs uppercase tracking-wider mb-2'>{subtitle || ''}</div>}
      {title && <h1 className='text-2xl font-extrabold text-slate-100'>{title}</h1>}
    </div>
    <div className='px-6'>
      <Card className='bg-slate-800/50'>
        <CardContent className='flex items-center justify-center min-h-[240px]'>
          {media || <div className='w-full h-48 bg-slate-700/60 rounded-xl flex items-center justify-center text-slate-300'>Illustration</div>}
        </CardContent>
      </Card>
    </div>
    {children}
    <div className='flex-1' />
    <div className='px-6 pb-6 flex flex-col items-center gap-4'>
      <div className='flex gap-2'>{Array.from({ length: total }).map((_, i) => <Dot key={i} active={i === step} />)}</div>
      <Button onClick={onNext} className='w-full bg-teal-500 text-slate-900 hover:bg-teal-400'>
        {nextText} <ArrowRight className='ml-2 h-4 w-4' />
      </Button>
    </div>
  </div>
)

export default function Onboarding() {
  const total = 10
  const [step, setStep] = useState(0)
  const [language, setLanguage] = useState(localStorage.getItem('lang') || 'English')
  const [knowledge, setKnowledge] = useState(localStorage.getItem('knowledge') || "I'm a complete beginner")
  const navigate = useNavigate()

  const goNext = () => {
    const s = Math.min(total - 1, step + 1)
    setStep(s)
    // When the user hits "Next" on the last slide, go to Home
    if (s === total - 1) {
      setTimeout(() => navigate('/home'), 0)
    }
  }

  const Slide = useMemo(() => {
    switch (step) {
      // 1 — Language
      case 0:
        return (
          <Frame
            title='Choose your language'
            subtitle='Language'
            step={step}
            total={total}
            onNext={() => { localStorage.setItem('lang', language); goNext() }}
            media={
              <div className='w-full space-y-2'>
                {['English','Deutsch','Español','Français','Português'].map((lang) => (
                  <button
                    key={lang}
                    onClick={() => setLanguage(lang)}
                    className={`w-full rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-left ${language===lang ? 'ring-2 ring-teal-500' : ''}`}
                  >
                    {lang}
                  </button>
                ))}
              </div>
            }
          />
        )

      // 2 — Knowledge level
      case 1:
        return (
          <Frame
            title='How much do you know about finance and trading?'
            subtitle='Quick question'
            step={step}
            total={total}
            onNext={() => { localStorage.setItem('knowledge', knowledge); goNext() }}
            media={
              <div className='w-full space-y-2'>
                {["I'm a complete beginner","I know some basics","I'm above average"].map((t) => (
                  <button
                    key={t}
                    onClick={() => setKnowledge(t)}
                    className={`w-full rounded-xl border border-slate-700 bg-slate-800/60 px-4 py-3 text-left ${knowledge===t ? 'ring-2 ring-teal-500' : ''}`}
                  >
                    {t}
                  </button>
                ))}
              </div>
            }
          />
        )

      // 3 — Course teaser
      case 2:
        return (
          <Frame
            title='Fool-proof trading crash course'
            subtitle='Quick intro'
            step={step}
            total={total}
            onNext={goNext}
            media={
              <Card className='w-full'>
                <CardContent>
                  <div className='flex items-center gap-3'>
                    <div className='h-12 w-12 rounded-xl bg-slate-700/60 flex items-center justify-center'><BookOpen/></div>
                    <div>
                      <div className='text-slate-100 font-semibold'>Making money</div>
                      <Button className='mt-1 bg-slate-200 text-slate-900 px-3 py-1 rounded-xl text-xs'>CONTINUE</Button>
                    </div>
                  </div>
                  <div className='mt-4 space-y-1 text-slate-400 text-sm'>
                    <div>✓ How much can you make with trading?</div>
                    <div>✓ How much are pro traders earning?</div>
                  </div>
                </CardContent>
              </Card>
            }
          />
        )

      // 4 — Trading simulator mock
      case 3:
        return (
          <Frame
            title='Practice trading without risking a penny'
            subtitle='Trading Simulator'
            step={step}
            total={total}
            onNext={goNext}
            media={
              <div className='w-full rounded-xl border border-slate-700 bg-slate-900 p-3'>
                <div className='grid grid-cols-12 gap-1 h-40'>
                  {Array.from({ length: 36 }).map((_, i) => (
                    <div key={i} className='flex flex-col justify-end'>
                      <div className='mx-auto w-2 bg-slate-700 rounded' style={{ height: 8 }} />
                      <div className='mx-auto w-2 bg-slate-500 rounded' style={{ height: Math.max(6, (i*7)%48) }} />
                    </div>
                  ))}
                </div>
                <div className='mt-3 grid grid-cols-2 gap-3'>
                  <Button className='bg-emerald-500 text-slate-900'>Buy</Button>
                  <Button className='bg-rose-500 text-white'>Sell</Button>
                </div>
              </div>
            }
          />
        )

      // 5 — Leaderboard
      case 4:
        return (
          <Frame
            title='Compete with other traders and friends for fame & fortune'
            subtitle='Leaderboard'
            step={step}
            total={total}
            onNext={goNext}
            media={
              <div className='w-full'>
                <div className='flex items-center justify-between text-slate-300 text-sm mb-3'>
                  <div className='flex gap-6'>
                    <button className='font-semibold text-slate-100 border-b-2 border-teal-400 pb-1'>Global</button>
                    <button className='text-slate-400'>Friends</button>
                  </div>
                  <div>5 days, 9 hours and 51 minutes</div>
                </div>
                <div className='grid grid-cols-3 gap-4'>
                  {[1,2,3].map((rank) => (
                    <Card key={rank} className='text-center'>
                      <CardContent>
                        <div className='mx-auto h-16 w-16 rounded-full bg-slate-700/60 flex items-center justify-center text-xl'>
                          {rank===1?'🥇':rank===2?'🥈':'🥉'}
                        </div>
                        <div className='mt-2 text-slate-100 font-semibold'>{rank===1?'Eva Green':'Nico San Juan'}</div>
                        <div className='text-slate-400 text-xs'>$10,100,097,604</div>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              </div>
            }
          />
        )

      // 6 — Preparing courses (spinner)
      case 5:
        return (
          <Frame
            title='Preparing your courses'
            step={step}
            total={total}
            onNext={goNext}
            media={<div className='w-40 h-40 rounded-full border-8 border-teal-500/30 border-t-teal-400 animate-spin mx-auto'/>}
          />
        )

      // 7 — Setting up platform (spinner)
      case 6:
        return (
          <Frame
            title='Setting up your trading platform'
            step={step}
            total={total}
            onNext={goNext}
            media={<div className='w-40 h-40 rounded-full border-8 border-teal-500/30 border-t-teal-400 animate-spin mx-auto'/>}
          />
        )

      // 8 — PRO upsell
      case 7:
        return (
          <Frame
            title='10X your trading skills with the PRO version'
            subtitle='PRO version benefits'
            step={step}
            total={total}
            onNext={goNext}
            media={
              <Card className='w-full'>
                <CardContent>
                  <div className='flex items-center gap-3'>
                    <div className='h-12 w-12 rounded-xl bg-slate-700/60 flex items-center justify-center'><ShieldCheck/></div>
                    <div>
                      <div className='text-slate-100 font-semibold'>Trusted by thousands</div>
                      <div className='text-slate-400 text-xs'>Research backed learning method</div>
                    </div>
                  </div>
                  <ul className='mt-4 space-y-2 text-slate-200 text-sm'>
                    <li>✓ Full Trading Course access</li>
                    <li>✓ +$400k game money</li>
                    <li>✓ Unlimited X100 leverages</li>
                    <li>✓ Undo losing trade</li>
                    <li>✓ No ads</li>
                  </ul>
                  <div className='mt-4 grid grid-cols-1 gap-3'>
                    <Button className='bg-teal-500 text-slate-900'>Explore the PRO version</Button>
                    <button className='text-slate-300 font-medium'>Start with free version</button>
                  </div>
                </CardContent>
              </Card>
            }
          />
        )

      // 9 — Notifications prompt
      case 8:
        return (
          <Frame
            title='Allow Stock Market Simulator Game to send you notifications?'
            subtitle='Notifications'
            step={step}
            total={total}
            onNext={goNext}
            media={
              <Card className='bg-slate-900'>
                <CardContent className='text-center'>
                  <Bell className='mx-auto h-10 w-10 text-slate-200' />
                  <p className='mt-3 text-slate-300'>Stay informed about contests, lessons and trading sessions.</p>
                  <div className='mt-4 grid grid-cols-2 gap-3'>
                    <Button className='bg-slate-700 text-slate-200'>Don't allow</Button>
                    <Button className='bg-teal-500 text-slate-900'>Allow</Button>
                  </div>
                </CardContent>
              </Card>
            }
          />
        )

      // 10 — Preview → Finish to /home
      case 9:
        return (
          <Frame
            title='Home Dashboard'
            subtitle='Preview'
            step={step}
            total={total}
            onNext={() => navigate('/home')}
            nextText='Finish'
            media={<div className='text-slate-300 text-center'>Preview of the dashboard UI below</div>}
          />
        )

      default:
        return null
    }
  }, [step, language, knowledge])

  return (
    <div className='min-h-[100svh] bg-slate-900 text-slate-200'>
      <div className='mx-auto max-w-sm min-h-[100svh] relative'>
        {Slide}
      </div>
    </div>
  )
}
