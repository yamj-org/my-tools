import { ArrowUpDown, Database, Globe, Languages, Upload } from 'lucide-react';
import { useLocale, useTranslations } from 'next-intl';
import { useToolLabels } from '@/hooks/useToolLabels';
import { Link } from '@/libs/I18nNavigation';
import { AppConfig } from '@/utils/AppConfig';
import { getToolPath, TOOLS } from '@/utils/ToolRegistry';
import { ButtonArrow, QR_LINK, QrDrawing, WheelDrawing } from './HomeArt';

/**
 * Every tool as a linked row beside a screenshot that follows the row under the pointer.
 * @returns The tools section.
 */
export const HomeTools = () => {
  const t = useTranslations('HomePage');
  const labels = useToolLabels();
  const locale = useLocale();

  return (
    <section className="section" id="tools" aria-labelledby="tools-h">
      <div className="wrap">
        <div className="section-head">
          <h2 id="tools-h">{t('tools_title')}</h2>
          <p>{t('tools_lead')}</p>
        </div>
        <div className="grid--top fill grid" data-peek>
          <ul className="rows tool-rows span-6">
            {TOOLS.map((tool) => (
              <li key={tool.id} data-peek-to={tool.slug}>
                <Link className="rows__name" href={getToolPath(tool.slug)}>
                  {labels[tool.id].name}
                </Link>
                <p>{labels[tool.id].description}</p>
              </li>
            ))}
          </ul>
          <div className="frame frame--photo tool-shot span-6 start-7">
            {TOOLS.map((tool, index) => (
              // The kit's peek list swaps the hidden attribute of plain img elements; next/image wraps them.
              // oxlint-disable-next-line next/no-img-element
              <img
                key={tool.id}
                className="frame__img"
                data-peek-for={tool.slug}
                src={`/home/tool-${tool.slug}-${locale}.jpg`}
                alt={t('tools_shot_alt', { name: labels[tool.id].name })}
                width={960}
                height={720}
                loading="lazy"
                hidden={index > 0}
                data-source="client"
                data-subject={labels[tool.id].name}
              />
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * The image converter: what goes in and out, beside a diagram of the canvas in the tab.
 * @returns The images section.
 */
export const HomeImages = () => {
  const t = useTranslations('HomePage');
  // On a narrow panel the diagram draws its tiles as pills with the name inside (kindCompact), so no name
  // sits under a small tile.
  const diagram = {
    layout: 'lanes',
    curve: 'curve',
    alt: t('diagram_alt'),
    input: {
      label: t('diagram_input'),
      icon: 'image',
      meta: 'PNG · JPG · WebP',
      kindCompact: 'pill',
    },
    core: { label: t('diagram_core'), icon: 'ui:app-window' },
    lanes: [
      { label: 'WebP', icon: 'webp', meta: t('diagram_quality'), kindCompact: 'pill' },
      { label: 'PNG', icon: 'ui:image', meta: t('diagram_lossless'), kindCompact: 'pill' },
      { label: 'JPG', icon: 'ui:image', meta: t('diagram_quality'), kindCompact: 'pill' },
    ],
    output: { label: t('diagram_output'), icon: 'ui:download', done: true, kindCompact: 'pill' },
  };

  return (
    <section className="section" id="images" aria-labelledby="images-h">
      <div className="wrap">
        <div className="grid--top fill grid">
          <div className="span-5 stack-6">
            <h2 id="images-h">{t('images_title')}</h2>
            <p className="t-lead">{t('images_lead')}</p>
            <ul className="facts">
              <li>{t('images_fact_quality')}</li>
              <li>{t('images_fact_sizes')}</li>
              <li>{t('images_fact_zip')}</li>
            </ul>
            <p>
              <Link className="link" href={getToolPath('image-converter')}>
                {t('images_link')}
              </Link>
            </p>
          </div>
          <div className="frame frame--split span-6 start-7">
            <div className="panel panel--diagram">
              <div
                className="dg"
                data-diagram={JSON.stringify(diagram)}
                data-icon-base="/assets/icons/"
              />
            </div>
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * The page's one moment: the statement's letters fly into their line as it scrolls in.
 * @returns The statement section.
 */
export const HomeStatement = () => {
  const t = useTranslations('HomePage');

  return (
    <section
      className="section statement"
      id="private"
      data-moment="letters-assemble"
      aria-labelledby="private-h"
    >
      <div className="wrap">
        <h2 id="private-h" className="mo-la__type">
          {t('statement_title')}
        </h2>
        <p className="mo-la__sub">{t('statement_lead')}</p>
      </div>
    </section>
  );
};

const DetailCard = (props: {
  title: string;
  body: string;
  label: string;
  href: string;
  children: React.ReactNode;
}) => (
  <article className="card card--row card--open span-6">
    <h3>
      <Link href={props.href}>{props.title}</Link>
    </h3>
    <p>{props.body}</p>
    <div className="panel">
      {/* A drawn view of the tool in live HTML; an img cannot hold it. */}
      {/* oxlint-disable-next-line jsx-a11y/prefer-tag-over-role */}
      <div className="mini" role="img" aria-label={props.label}>
        {props.children}
      </div>
    </div>
  </article>
);

const QR_TYPE_KEYS = [
  'qr_type_url',
  'qr_type_text',
  'qr_type_email',
  'qr_type_phone',
  'qr_type_sms',
  'qr_type_wifi',
  'qr_type_contact',
  'qr_type_location',
  'qr_type_event',
] as const;

/**
 * Four tools up close, two screens: each card names what the tool does and shows it.
 * @returns The details section.
 */
export const HomeDetails = () => {
  const t = useTranslations('HomePage');
  const tWheel = useTranslations('WheelOfNames');
  const names = tWheel('sample_names').split('\n');

  return (
    <section className="section g2" id="details" aria-labelledby="details-h">
      <div className="wrap">
        <div className="group">
          <div className="section-head">
            <h2 id="details-h">
              {t('details_title')} <span className="muted">{t('details_muted')}</span>
            </h2>
          </div>
          <div className="grid">
            <DetailCard
              title={t('card_qr_title')}
              body={t('card_qr_body')}
              label={t('card_qr_label')}
              href={getToolPath('qr-code-generator')}
            >
              <div className="mini-qr">
                <ul className="mini-chips">
                  {QR_TYPE_KEYS.map((key, index) => (
                    <li key={key} className={index === 0 ? 'is-on' : undefined}>
                      {t(key)}
                    </li>
                  ))}
                </ul>
                <QrDrawing payload={QR_LINK} className="mini-qr__code" />
              </div>
            </DetailCard>
            <DetailCard
              title={t('card_diff_title')}
              body={t('card_diff_body')}
              label={t('card_diff_label')}
              href={getToolPath('text-diff')}
            >
              <div className="mini-diff">
                <p>
                  {t('piece_diff_old')
                    .split(' ')
                    .map((word, index) => (
                      <span
                        key={index}
                        className={index === 2 || index === 5 ? 'is-del' : undefined}
                      >
                        {word}{' '}
                      </span>
                    ))}
                </p>
                <p>
                  {t('piece_diff_new')
                    .split(' ')
                    .map((word, index) => (
                      <span
                        key={index}
                        className={index === 2 || index === 5 ? 'is-ins' : undefined}
                      >
                        {word}{' '}
                      </span>
                    ))}
                </p>
              </div>
            </DetailCard>
          </div>
        </div>
        <div className="grid">
          <DetailCard
            title={t('card_md_title')}
            body={t('card_md_body')}
            label={t('card_md_label')}
            href={getToolPath('markdown-editor')}
          >
            <div className="mini-md">
              <pre>
                {`# ${t('md_heading')}\n\n- ~~${t('md_item_one')}~~\n- ${t('md_item_two')}`}
              </pre>
              <div>
                <strong>{t('md_heading')}</strong>
                <ul>
                  <li className="is-done">{t('md_item_one')}</li>
                  <li>{t('md_item_two')}</li>
                </ul>
              </div>
            </div>
          </DetailCard>
          <DetailCard
            title={t('card_wheel_title')}
            body={t('card_wheel_body')}
            label={t('card_wheel_label')}
            href={getToolPath('random-wheel')}
          >
            <div className="mini-wheel">
              <WheelDrawing names={names} className="mini-wheel__disc" />
              <p>
                <span>{t('piece_wheel_winner')}</span>
                <strong>{names[0]}</strong>
              </p>
            </div>
          </DetailCard>
        </div>
      </div>
    </section>
  );
};

const QUESTION_KEYS = [
  ['q_upload', 'a_upload', Upload],
  ['q_ip', 'a_ip', Globe],
  ['q_storage', 'a_storage', Database],
  ['q_order', 'a_order', ArrowUpDown],
  ['q_language', 'a_language', Languages],
] as const;

/**
 * The questions people ask before they trust a tool with a file, every answer open.
 * @returns The questions section.
 */
export const HomeQuestions = () => {
  const t = useTranslations('HomePage');

  return (
    <section className="section" id="questions" aria-labelledby="questions-h">
      <div className="wrap">
        <div className="grid--top fill grid">
          <div className="span-5 stack-4">
            <h2 id="questions-h">{t('questions_title')}</h2>
            <p className="muted">{t('questions_lead')}</p>
          </div>
          <div className="faq span-6 start-7">
            {QUESTION_KEYS.map(([question, answer, Icon]) => (
              <div key={question} className="faq__item">
                <span className="ic-tile ic-tile--40">
                  <Icon className="ic ic-svg ic-accent" aria-hidden />
                </span>
                <h3>{t(question)}</h3>
                <p>{t(answer)}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};

/**
 * The close (the main action and the name set wide) and the footer, one screen.
 * @returns The closing footer.
 */
export const HomeClosing = () => {
  const t = useTranslations('HomePage');
  const labels = useToolLabels();

  return (
    <footer className="footer closing" id="contact" aria-labelledby="close-h">
      <div className="wrap">
        <div className="closing__cta close--word">
          <div className="section-head--split">
            <div>
              <h2 id="close-h">{t('close_title')}</h2>
              <p className="t-lead">{t('close_lead')}</p>
            </div>
            <a className="btn btn--primary" href="#tools">
              {t('main_action')}
              <ButtonArrow />
            </a>
          </div>
          <p className="close__word" aria-hidden>
            {t('close_word')}
          </p>
        </div>
        <div className="closing__links">
          <div className="grid">
            <div className="span-4 stack-4">
              <a className="nav__logo" href="#top">
                <span className="mark" data-mark="arc" aria-hidden />
                {AppConfig.name}
              </a>
              <p className="footer__lede">{t('footer_lede')}</p>
            </div>
            <div className="span-2 footer__col footer__col--tools">
              <h3>{t('footer_tools')}</h3>
              <ul>
                {TOOLS.map((tool) => (
                  <li key={tool.id}>
                    <Link href={getToolPath(tool.slug)}>{labels[tool.id].name}</Link>
                  </li>
                ))}
              </ul>
            </div>
            <div className="span-2 footer__col footer__col--page">
              <h3>{t('footer_page')}</h3>
              <ul>
                <li>
                  <a href="#images">{t('nav_images')}</a>
                </li>
                <li>
                  <a href="#details">{t('nav_details')}</a>
                </li>
                <li>
                  <a href="#questions">{t('nav_questions')}</a>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>{t('footer_language')}</h3>
              <ul>
                <li>
                  <Link href="/" locale="en">
                    {t('footer_english')}
                  </Link>
                </li>
                <li>
                  <Link href="/" locale="vi">
                    {t('footer_vietnamese')}
                  </Link>
                </li>
              </ul>
            </div>
            <div className="span-2 footer__col">
              <h3>{t('footer_author')}</h3>
              <ul>
                <li>
                  <a href="https://github.com/nguyenduc2710">{t('footer_github')}</a>
                </li>
              </ul>
            </div>
          </div>
          <div className="footer__legal">
            <span>
              {t('footer_legal', { year: new Date().getFullYear(), name: AppConfig.name })}
            </span>
            <div className="socials" />
          </div>
        </div>
      </div>
    </footer>
  );
};
