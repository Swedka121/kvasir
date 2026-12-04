import Link from 'next/link';
import Grainient from '@org/ui/components/Grainient';
import Dither from '@org/ui/components/Dither';
import { StaticTrace, TraceItem } from '@org/ui/components/StaticTrace';
import Image from 'next/image';

const kvasirWorkflowTrace: TraceItem[] = [
  {
    title: 'Upload Notes',
    element:
      'Drop in your PDF, text, or lecture — the system instantly breaks down the material into subtopics and builds a mini-RAG base.',
  },
  {
    title: 'Flashcard Drill',
    element:
      'Reinforce core terms, definitions, and facts using an interactive Active Recall flashcard trainer.',
  },
  {
    title: 'Feynman Method',
    element:
      'Explain the material to a curious AI student who tests your knowledge strictly against your notes and flags logical gaps.',
  },
  {
    title: 'Exam Passed',
    element:
      'Achieve a stable understanding index (≥80%), walk into your exam with total confidence, and ace the subject stress-free.',
  },
];

const traditionalWorkflowTrace: TraceItem[] = [
  {
    title: 'Reread Material',
    element:
      'Spend hours mindlessly rereading 40 pages of raw PDF text, creating a false sense of security and complete mental clutter.',
  },
  {
    title: 'Manual Cramming',
    element:
      "Spend extra time manually writing out flashcards or highlighting endless text blocks without knowing what's actually important.",
  },
  {
    title: 'Random AI Chatting',
    element:
      'Ask generic AI chatbots that hallucinate and flood your head with confusing outside info not required by your curriculum.',
  },
  {
    title: 'Exam Panic',
    element:
      'Blank out during the exam because you mistook text recognition for real understanding, leading to burnout and low grades.',
  },
];

export default function Page() {
  return (
    <div className="min-h-screen overflow-x-hidden">
      <header className="w-full h-16 px-4 sm:px-8 lg:px-20 flex flex-row items-center justify-between lg:justify-start gap-4 lg:gap-20 bg-accent/40">
        <div>
          <h2 className="text-lg font-bold">Kvasir</h2>
        </div>
        <nav className="hidden sm:flex flex-row items-center gap-4 text-sm">
          <Link href={'/'}>Home</Link>
          {/* <Link href={'/downloads'}>Downloads</Link> */}
          <Link href={'https://github.com/Swedka121/kvasir'}>
            See on Github
          </Link>
        </nav>
        <Link
          href={'/downloads'}
          className="sm:hidden text-sm font-medium rounded-md border border-border px-3 py-2"
        >
          Download
        </Link>
      </header>
      <main>
        <section className="relative w-full min-h-[32rem] sm:min-h-[40rem] lg:min-h-[50rem] flex justify-center items-center px-4 py-16">
          <div className="absolute inset-0 -z-10">
            <div className="relative w-full h-full">
              <Grainient
                colors={['#120f17', '#2a0f0a', '#9a3412', '#f97316', '#fed7aa']}
                angle={55}
                flow={0.8}
                silk={0.35}
                grainAmount={0.08}
                type="linear"
                bands={1}
                softness={1}
                scale={1}
                speed={1}
                grainSize={1.2}
                grainAnimated
                contrast={1}
                saturation={1}
                variation={0}
                interactive
                stir={1}
                clickSwirl
                intro
                lightMode={false}
              />
            </div>
          </div>
          <div className="w-full h-max flex flex-col items-center text-center">
            <h1 className="text-6xl sm:text-8xl lg:text-9xl font-(family-name:--font-goldman) uppercase">
              Kvasir
            </h1>
            <p className="font-light text-base sm:text-lg">
              Your deep learning platform
            </p>

            <div className="flex w-full max-w-sm sm:w-auto flex-col sm:flex-row gap-3 sm:gap-4 items-stretch sm:items-center mt-8 sm:mt-10">
              <Link
                href={'/downloads'}
                className="inline-flex h-12 items-center justify-center rounded-lg bg-white px-5 text-base font-medium text-blue-950 transition-colors hover:bg-secondary"
              >
                Download app
              </Link>
              <Link
                href={'#comparison'}
                className="inline-flex h-12 items-center justify-center rounded-lg border border-transparent bg-secondary px-5 text-base font-medium text-secondary-foreground transition-colors hover:bg-secondary/80"
              >
                Read More
              </Link>
            </div>
          </div>
        </section>
        <section className="w-full grid grid-cols-1 lg:grid-cols-4 min-h-300 lg:auto-rows-[30em] p-4 sm:p-8 lg:p-20 gap-4 sm:gap-5">
          <div className="relative rounded-sm bg-accent/40 md:col-span-1 lg:row-span-2 p-5 overflow-hidden min-h-72 lg:min-h-0">
            <h2 className="text-xl font-bold font-mono z-20 relative">
              <span className="text-3xl font-black font-sans">01</span> The
              Illusion of Competence
            </h2>
            <p className="font-light text-sm  z-20 relative">
              Why simply rereading notes fails you in exams.
            </p>
            <div className="w-full h-30 absolute top-0 left-0 backdrop-blur-lg bg-black/20 z-10 blur-md"></div>
            <Image
              src={'/illustration1.jpg'}
              width={800}
              height={1440}
              alt="il1"
              className="absolute top-0 left-0 w-full h-full z-0 aspect-4/3"
            />
          </div>
          <div className="relative rounded-sm bg-accent/40 md:col-span-1 overflow-hidden min-h-72 lg:min-h-0 max-md:hidden">
            <Dither
              waveColor="#722a03"
              backgroundColor="#ffb98a"
              ditherMode="bayer"
              colorNum={6}
              pixelSize={2}
              waveSpeed={0.04}
              waveFrequency={2.8}
              waveAmplitude={0.3}
              mouseEffect="erase"
              mouseRadius={0.3}
              palette={[]}
              scale={0.85}
              contrast={1}
              brightness={-0.01}
              mouseStrength={1.35}
              trail={0.75}
              enableMouseInteraction
              clickRipple
              intro
              disableAnimation={false}
            />
          </div>
          <div className="relative rounded-sm bg-accent/40 md:col-span-2 p-5 overflow-hidden min-h-72 lg:min-h-0">
            <h2 className="text-xl font-bold font-mono z-20 relative">
              <span className="text-3xl font-black font-sans">02</span> AI
              Hallucinations
            </h2>
            <p className="font-light text-sm z-20 relative">
              How standard chatbots clutter your head with unnecessary
              information.
            </p>
            <div className="w-full h-30 absolute top-0 left-0 backdrop-blur-lg bg-black/20 z-10 blur-md"></div>
            <Image
              src={'/illustration2.jpg'}
              width={1440}
              height={800}
              alt="il2"
              className="absolute top-0 left-0 w-full h-full z-0"
            />
          </div>
          <div className="relative rounded-sm bg-accent/40 md:col-span-2 p-5 min-h-72 lg:min-h-0 overflow-clip">
            <h2 className="text-xl font-bold font-mono z-20 relative">
              <span className="text-3xl font-black font-sans ">03</span>{' '}
              Material Chaos
            </h2>
            <p className="font-light text-sm z-20 relative">
              The lack of structure in heavy PDF documents.
            </p>
            <div className="w-full h-30 absolute top-0 left-0 backdrop-blur-lg bg-black/20 z-10 blur-md"></div>
            <Image
              src={'/illustration3.jpg'}
              width={1440}
              height={800}
              alt="il3"
              className="absolute top-0 left-0 w-full h-full z-0"
            />
          </div>
          <div className="relative rounded-sm bg-accent/40 md:col-span-1 overflow-hidden min-h-72 lg:min-h-0 max-md:hidden">
            <Dither
              waveColor="#722a03"
              backgroundColor="#ffb98a"
              ditherMode="bayer"
              colorNum={6}
              pixelSize={2}
              waveSpeed={0.04}
              waveFrequency={2.8}
              waveAmplitude={0.3}
              mouseEffect="erase"
              mouseRadius={0.3}
              palette={[]}
              scale={0.85}
              contrast={1}
              brightness={-0.01}
              mouseStrength={1.35}
              trail={0.75}
              enableMouseInteraction
              clickRipple
              intro
              disableAnimation={false}
            />
          </div>
        </section>
        <div className="w-full h-max relative">
          <div className="w-full h-full absolute top-0 left-0">
            <div className="relative h-full w-full -z-10">
              <Grainient
                colors={['#120f17', '#2a0f0a', '#9a3412', '#f97316', '#fed7aa']}
                angle={55}
                flow={0.8}
                silk={0.35}
                grainAmount={0.08}
                type="linear"
                bands={1}
                softness={1}
                scale={1}
                speed={1}
                grainSize={1.2}
                grainAnimated
                contrast={1}
                saturation={1}
                variation={0}
                interactive
                stir={1}
                clickSwirl
                intro
                lightMode={false}
              />
            </div>
          </div>
          <section
            id="comparison"
            className="w-[calc(100%-2rem)] sm:w-[calc(100%-4rem)] lg:w-2/3 h-max mx-auto grid grid-cols-1 lg:grid-cols-[1fr_40px_1fr] gap-8 lg:gap-20 bg-background px-4 sm:px-8 lg:px-30 py-10 sm:py-14 lg:py-20"
          >
            <div className="w-full h-max flex flex-col gap-4">
              <h2 className="text-3xl font-bold font-(family-name:--font-goldman)">
                With Kvasir
              </h2>
              <StaticTrace trace={kvasirWorkflowTrace} className="w-full" />
            </div>
            <div className="flex justify-center items-center text-2xl sm:text-4xl font-black py-2 lg:py-0">
              Vs
            </div>
            <div className="w-full h-max flex flex-col gap-4">
              <h2 className="text-3xl font-bold font-(family-name:--font-goldman)">
                Traditional learning
              </h2>
              <StaticTrace
                trace={traditionalWorkflowTrace}
                className="w-full"
              />
            </div>
          </section>
        </div>
      </main>
      <footer className="border-t border-border/60 bg-accent/20 px-4 sm:px-8 lg:px-20 py-8">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-6 text-center sm:text-left">
          <div>
            <p className="font-bold">Kvasir</p>
            <p className="text-sm text-muted-foreground">
              Learn deeply. Remember confidently.
            </p>
          </div>
          <nav className="flex flex-wrap justify-center sm:justify-end items-center gap-5 text-sm">
            <Link href={'/'}>Home</Link>
            {/* <Link href={'/downloads'}>Downloads</Link> */}
            <Link href={'https://github.com/Swedka121/kvasir'}>GitHub</Link>
          </nav>
        </div>
        <p className="mt-8 text-center text-xs text-muted-foreground">
          © {new Date().getFullYear()} Kvasir
        </p>
      </footer>
    </div>
  );
}
