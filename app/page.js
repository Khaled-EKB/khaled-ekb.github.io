import Image from 'next/image';
import ContactForm from '@/components/ContactForm';
import Motion from '@/components/Motion';
import { CASE_STUDIES, METHOD, MY_STORY, PROFILE, SKILLS, SOCIAL } from '@/data/portfolioData';
import { canSendEmail } from '@/lib/email';
import { SITE_DESCRIPTION, SITE_URL } from '@/lib/site';

const personLd = {
  '@context': 'https://schema.org',
  '@type': 'Person',
  name: PROFILE.name,
  alternateName: PROFILE.nameArabic,
  jobTitle: PROFILE.role,
  description: SITE_DESCRIPTION,
  ...(SITE_URL && { url: SITE_URL, image: `${SITE_URL}/work/khaled-cartoon.webp` }),
  homeLocation: { '@type': 'Country', name: 'Jordan' },
  affiliation: { '@type': 'CollegeOrUniversity', name: PROFILE.university },
  knowsLanguage: ['ar', 'en'],
  knowsAbout: ['Java', 'HTML', 'CSS', 'JavaScript', 'React', 'Next.js', 'Security basics', 'Networking'],
  sameAs: SOCIAL.map((s) => s.url),
};

const PROMISE =
  'I listen first. I write down what people really need. Then I build it, so it feels obvious to the person using it.';

const PHONES = [
  { file: 'phone-en-today', alt: 'My Story on a phone: today’s page in English with three sample tasks.' },
  { file: 'phone-ar-today', alt: 'The same page in Arabic, reading from right to left.' },
  { file: 'phone-en-year', alt: 'The year page: each goal is a pen whose ink runs down as the goal gets done.' },
  { file: 'phone-ar-year', alt: 'The year page in Arabic.' },
];

const bakery = CASE_STUDIES.find((s) => s.id === 'bakery');
const fitness = CASE_STUDIES.find((s) => s.id === 'fitness');
const list = (items) => `${items.slice(0, -1).join(', ')} and ${items.at(-1)}`;

function Arabic({ children, ...rest }) {
  return (
    <span lang="ar" dir="rtl" {...rest}>
      {children}
    </span>
  );
}

function Screen({ lang, alt, className }) {
  return (
    // The two files are already sized for phones and for large screens.
    // eslint-disable-next-line @next/next/no-img-element
    <img
      className={className}
      src={`/work/my-story-${lang}.webp`}
      srcSet={`/work/my-story-${lang}-small.webp 960w, /work/my-story-${lang}.webp 1920w`}
      sizes="(max-width: 767px) 92vw, 72vw"
      width="1920"
      height="1200"
      loading="lazy"
      decoding="async"
      alt={alt}
    />
  );
}

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(personLd).replace(/</g, '\\u003c') }}
      />
      <a className="skip" href="#main">
        Skip to content
      </a>

      <header className="top">
        <a className="home" href="#main">
          <Arabic>{PROFILE.nameArabic}</Arabic>
        </a>
        <nav aria-label="Main">
          <a href="#work">Work</a>
          <a href="#about">About</a>
          <a href="#contact">Contact</a>
        </nav>
      </header>

      <main id="main" tabIndex={-1}>
        <section className="hero" data-scene="leave" aria-labelledby="hero-title">
          <h1 id="hero-title">
            <span>Khaled</span> <span>Hamo</span>
          </h1>
          <Image
            className="figure"
            src="/work/khaled-cartoon.webp"
            width={816}
            height={1500}
            sizes="(max-width: 767px) 72vw, 480px"
            preload
            alt="A cartoon of Khaled with glasses, a beard, a dark trench coat and a white turtleneck, smiling."
          />
          <div className="hero-text">
            <p>Websites and business systems that feel at home in Arabic and English.</p>
            <p className="actions">
              <a className="button" href="#work">
                See my work
              </a>
              <a className="button quiet" href="#contact">
                Contact me
              </a>
            </p>
          </div>
        </section>

        <div className="sheet">
          <section className="name-film" data-scene="pass" aria-labelledby="film-title">
            <h2 id="film-title">
              In Arabic, <Arabic>خالد</Arabic> means the one that lasts.
            </h2>
            <video
              controls
              playsInline
              preload="none"
              poster="/work/khaled-film.webp"
              width="1280"
              height="720"
              aria-label="A film about Khaled’s name, 71 seconds, with music and no speech. The wind erases everything written in the sand: a note, a call, a whole day. A notebook and a bakery system rise from the sand, then a storm nearly buries his name. At dawn the name and everything he built are still standing. The sand then rises and becomes his portrait. The words on screen are in Arabic and English."
            >
              <source src="/work/khaled-film.mp4" type="video/mp4" />
            </video>
            <p>71 seconds, best with sound.</p>
          </section>

          <section className="promise" data-scene="pass" aria-label="How I work">
            <p>
              {PROMISE.split(' ').map((word, i, all) => (
                <span key={i} style={{ '--i': i / all.length }}>
                  {word}{' '}
                </span>
              ))}
            </p>
          </section>

          <section id="work" aria-labelledby="my-story-title">
            <div className="laptop-scene" data-scene="stay" data-steps="0.6">
              <div className="stage">
                <header>
                  <h2 id="my-story-title">
                    My Story <Arabic>حكايتي</Arabic>
                  </h2>
                  <div className="lines">
                    <p>A notebook for your day and your year.</p>
                    <p>In Arabic, the whole page turns around.</p>
                  </div>
                </header>
                <div className="laptop">
                  <div className="lid">
                    <div className="display">
                      <Screen
                        lang="en"
                        alt="My Story in English: a page of the notebook with three sample tasks, two crossed out, and yearly goals beside it."
                      />
                      <Screen
                        className="turned"
                        lang="ar"
                        alt="The same page in Arabic, fully mirrored from right to left."
                      />
                      <i className="edge" />
                    </div>
                  </div>
                  <div className="base" />
                </div>
              </div>
            </div>

            <div className="wrap story">
              <p className="big">
                No account, no server, no tracking. Each notebook stays in its owner’s browser, and it keeps
                working without internet.
              </p>
              <div>
                <p>
                  A 3D quill writes the title and a new quote every day of the year. Finishing a daily task can
                  move a yearly goal forward, and a monthly review asks how far each one got.
                </p>
                <p>It is live and free, and 48 automated tests cover it. Built with {list(MY_STORY.builtWith)}.</p>
                <p className="actions">
                  <a className="button" href={MY_STORY.live}>
                    Open My Story
                  </a>
                  <a className="button quiet" href={MY_STORY.source}>
                    See the code
                  </a>
                </p>
              </div>
            </div>

            <div className="phones" data-scene="pass">
              {PHONES.map(({ file, alt }, i) => (
                <div className="phone" key={file} style={{ '--n': i - 1.5 }}>
                  <Image src={`/work/${file}.webp`} width={640} height={1385} sizes="(max-width: 767px) 44vw, 300px" alt={alt} />
                </div>
              ))}
            </div>

            <div className="film" data-scene="pass">
              <div>
                <h3>The film is one line of ink</h3>
                <p>
                  It tangles, crosses out tasks, climbs to a goal and draws a lock, without the quill ever leaving
                  the page. 52 seconds, in Arabic, with sound.
                </p>
              </div>
              <video controls playsInline preload="none" poster="/work/my-story-film.webp" width="720" height="1280" aria-label="The My Story film. It has music and Arabic text on screen, and no speech.">
                <source src="/work/my-story-film.mp4" type="video/mp4" />
              </video>
            </div>
          </section>

          <section className="cake-scene" data-scene="stay" data-steps="0 0.28 0.44 0.6 0.76" aria-labelledby="bakery-title">
            <div className="stage">
              <div className="cake" aria-hidden="true">
                {[{ layer: 'plate', at: 0 }, ...METHOD].map(({ layer, at }, i) => (
                  <Image key={layer} src={`/work/cake-${layer}.webp`} width={1200} height={760} sizes="(max-width: 767px) 92vw, 700px" alt="" style={{ '--at': at, '--k': i }} />
                ))}
              </div>
              <div className="recipe">
                <h2 id="bakery-title">A system for a bakery, layer by layer</h2>
                <p>
                  {bakery.summary} I lead its development. It is still being built.
                </p>
                <ol>
                  {METHOD.map(({ step, text }) => (
                    <li key={step}>
                      <h3>{step}</h3>
                      <div>
                        <p>{text}</p>
                      </div>
                    </li>
                  ))}
                </ol>
                <p className="small">Private client work, so there is no public link. Ask me and I’ll talk you through it.</p>
              </div>
            </div>
          </section>

          <section className="wrap fitness" aria-labelledby="fitness-title">
            <h2 id="fitness-title">{fitness.title}</h2>
            <div>
              <p className="big">{fitness.problem}</p>
              <p>
                {fitness.work} {fitness.result} Built with {list(fitness.builtWith)}.
              </p>
            </div>
          </section>

          <section className="about" id="about" aria-labelledby="about-title">
            <div className="wrap">
              <h2 id="about-title">
                Computer Science student. Freelance web developer. Jordan, or anywhere remote.
              </h2>
              <dl>
                {SKILLS.map(({ group, items }) => (
                  <div key={group}>
                    <dt>{group}</dt>
                    <dd>{items.join(', ')}</dd>
                  </div>
                ))}
                <div>
                  <dt>I study at</dt>
                  <dd>{PROFILE.university}</dd>
                </div>
              </dl>
            </div>
          </section>

          <section className="wrap contact" id="contact" aria-labelledby="contact-title">
            <div>
              <h2 id="contact-title">Tell me what you need built</h2>
              <p>A few sentences are enough: who will use it, and what is hard for them today.</p>
            </div>
            <ContactForm canSend={canSendEmail()} />
          </section>

          <footer className="wrap bottom">
            <p>
              {PROFILE.name} <Arabic>{PROFILE.nameArabic}</Arabic>
            </p>
            <ul>
              {SOCIAL.map(({ name, url }) => (
                <li key={name}>
                  <a href={url} rel="me">
                    {name}
                  </a>
                </li>
              ))}
              <li>
                <a href={`mailto:${PROFILE.email}`}>Email</a>
              </li>
            </ul>
          </footer>
        </div>
      </main>
      <Motion />
    </>
  );
}
