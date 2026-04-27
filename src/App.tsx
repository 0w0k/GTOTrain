import React, { useState } from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Play, Sparkles } from 'lucide-react';
import { TrainerPage } from './components/TrainerPage';

type View = 'landing' | 'trainer';

const cinematicSections = [
  {
    eyebrow: 'Tournament Focus',
    title: '每一手，都是高压决策。',
    body: '像看比赛一样进入状态。',
    video: '/media/poker-hero.mp4',
  },
  {
    eyebrow: 'Pressure & Tempo',
    title: '下注频率、节奏、连胜感。',
    body: '训练不该只是做题，它该像一场现场对局。',
    video: '/media/poker-burst.mp4',
  },
];

const galleryCards = [
  {
    image: '/media/poker-player.jpg',
    title: '读牌桌',
  },
  {
    image: '/media/poker-chips.jpg',
    title: '读下注',
  },
];

export default function App() {
  const [view, setView] = useState<View>('landing');

  if (view === 'trainer') {
    return <TrainerPage onBack={() => setView('landing')} />;
  }

  return (
    <div className="min-h-screen bg-black text-white">
      <header className="fixed inset-x-0 top-0 z-50">
        <div className="mx-auto flex max-w-[1440px] items-center justify-between px-4 py-4 sm:px-6 lg:px-10">
          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
            className="rounded-full border border-white/15 bg-white/8 px-4 py-2 text-sm font-bold backdrop-blur-xl"
          >
            GTO Trainer
          </motion.div>
          <motion.button
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.08 }}
            onClick={() => setView('trainer')}
            className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-2.5 text-sm font-black text-slate-950 shadow-[0_12px_30px_rgba(255,255,255,0.18)] transition hover:scale-[1.02]"
          >
            进入训练器
            <ArrowRight className="h-4 w-4" />
          </motion.button>
        </div>
      </header>

      <main className="bg-black">
        <section className="relative min-h-screen overflow-hidden">
          <video
            className="absolute inset-0 h-full w-full object-cover"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
          >
            <source src="/media/poker-hero.mp4" type="video/mp4" />
          </video>
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(15,23,42,0.1),rgba(2,6,23,0.74)_68%,rgba(0,0,0,0.92))]" />
          <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.42),rgba(0,0,0,0.08),rgba(0,0,0,0.76))]" />

          <div className="relative mx-auto flex min-h-screen max-w-[1440px] flex-col items-center justify-center px-4 text-center sm:px-6 lg:px-10">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.9 }}
              className="max-w-5xl"
            >
              <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-4 py-2 text-sm font-bold text-white/80 backdrop-blur-xl">
                <Sparkles className="h-4 w-4 text-amber-300" />
                Texas Hold'em Decision Trainer
              </div>
              <h1 className="text-5xl font-black tracking-tight text-white sm:text-6xl lg:text-8xl">
                少一点解释。
                <br />
                多一点上桌感。
              </h1>
              <p className="mx-auto mt-6 max-w-xl text-base leading-8 text-white/70 sm:text-lg">
                用更沉浸的方式训练 flop 决策、下注频率和连胜节奏。
              </p>
              <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
                <button
                  onClick={() => setView('trainer')}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-7 py-4 text-base font-black text-slate-950 shadow-[0_20px_40px_rgba(255,255,255,0.18)] transition hover:scale-[1.03]"
                >
                  开始训练
                  <Play className="h-4 w-4 fill-current" />
                </button>
                <a
                  href="#cinematic"
                  className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-7 py-4 text-base font-bold text-white/88 backdrop-blur-xl transition hover:bg-white/14"
                >
                  向下观看
                  <ArrowRight className="h-4 w-4" />
                </a>
              </div>
            </motion.div>
          </div>
        </section>

        <section id="cinematic" className="bg-black">
          {cinematicSections.map((section, index) => (
            <section key={section.title} className="relative min-h-[180vh]">
              <div className="sticky top-0 h-screen overflow-hidden">
                <video
                  className="absolute inset-0 h-full w-full object-cover"
                  autoPlay
                  muted
                  loop
                  playsInline
                  preload="auto"
                >
                  <source src={section.video} type="video/mp4" />
                </video>
                <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(0,0,0,0.74),rgba(0,0,0,0.14)_36%,rgba(0,0,0,0.78))]" />
                <motion.div
                  initial={{ opacity: 0, y: 36 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: false, amount: 0.45 }}
                  transition={{ duration: 0.9 }}
                  className={`relative mx-auto flex h-full max-w-[1440px] items-end px-4 pb-24 sm:px-6 lg:px-10 ${index % 2 === 0 ? 'justify-start' : 'justify-end'}`}
                >
                  <div className="max-w-xl">
                    <div className="text-xs font-bold uppercase tracking-[0.32em] text-white/45">{section.eyebrow}</div>
                    <h2 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl lg:text-6xl">
                      {section.title}
                    </h2>
                    <p className="mt-5 text-lg leading-8 text-white/72">
                      {section.body}
                    </p>
                  </div>
                </motion.div>
              </div>
            </section>
          ))}
        </section>

        <section className="bg-[#05070b] px-4 py-24 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-[1440px]">
            <div className="mb-12 text-center">
              <div className="text-xs font-bold uppercase tracking-[0.32em] text-white/35">Visual Rhythm</div>
              <h2 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-5xl">
                图像主导，文字退后。
              </h2>
            </div>

            <div className="grid gap-6 lg:grid-cols-[1.2fr_0.8fr]">
              <motion.div
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.8 }}
                className="overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/5"
              >
                <img
                  src={galleryCards[0].image}
                  alt={galleryCards[0].title}
                  className="h-[34rem] w-full object-cover"
                />
              </motion.div>

              <div className="grid gap-6">
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.8, delay: 0.08 }}
                  className="overflow-hidden rounded-[2.5rem] border border-white/10 bg-white/5"
                >
                  <img
                    src={galleryCards[1].image}
                    alt={galleryCards[1].title}
                    className="h-[20rem] w-full object-cover"
                  />
                </motion.div>
                <motion.div
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.8, delay: 0.14 }}
                  className="flex min-h-[13rem] flex-col justify-between rounded-[2.5rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.03))] p-8"
                >
                  <div>
                    <div className="text-xs font-bold uppercase tracking-[0.28em] text-white/35">Built For Flow</div>
                    <div className="mt-4 text-3xl font-black tracking-tight text-white">
                      更像发布页，
                      <br />
                      也更像比赛现场。
                    </div>
                  </div>
                  <div className="text-base leading-8 text-white/65">
                    进入训练器之前，先把情绪和注意力拉到牌桌上。
                  </div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        <section className="bg-black px-4 py-24 sm:px-6 lg:px-10">
          <div className="mx-auto max-w-[1200px] overflow-hidden rounded-[3rem] border border-white/10 bg-[linear-gradient(180deg,rgba(255,255,255,0.08),rgba(255,255,255,0.02))] px-6 py-16 text-center shadow-[0_30px_90px_rgba(0,0,0,0.35)] sm:px-10 lg:px-16">
            <div className="mx-auto max-w-3xl">
              <div className="text-xs font-bold uppercase tracking-[0.32em] text-white/35">Ready To Play</div>
              <h2 className="mt-4 text-4xl font-black tracking-tight text-white sm:text-6xl">
                现在，开始你的第一手。
              </h2>
              <div className="mt-10">
                <button
                  onClick={() => setView('trainer')}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-8 py-4 text-base font-black text-slate-950 shadow-[0_20px_40px_rgba(255,255,255,0.16)] transition hover:scale-[1.03]"
                >
                  进入训练器
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
