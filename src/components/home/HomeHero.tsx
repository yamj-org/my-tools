import { useLocale, useTranslations } from 'next-intl';
import { useToolLabels } from '@/hooks/useToolLabels';
import { Link } from '@/libs/I18nNavigation';
import { AppConfig } from '@/utils/AppConfig';
import { getToolPath, TOOLS } from '@/utils/ToolRegistry';
import { ButtonArrow, QR_LINK, QrDrawing, WheelDrawing } from './HomeArt';

const Chevron = () => (
  <svg className="chev" viewBox="0 0 12 12" aria-hidden>
    <path
      d="M3 4.5l3 3 3-3"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.5"
      strokeLinecap="round"
      strokeLinejoin="round"
    />
  </svg>
);

/**
 * The fixed bar: the mark and name, four section words, the language and the main action.
 * @returns The page header.
 */
export const HomeNav = () => {
  const t = useTranslations('HomePage');
  const labels = useToolLabels();
  const locale = useLocale();
  const columns = [TOOLS.slice(0, 4), TOOLS.slice(4)];

  return (
    <header className="nav nav--centre">
      <div className="wrap nav__bar">
        <a className="skip-link" href="#top">
          {t('skip_link')}
        </a>
        <a className="nav__logo" href="#top">
          <span className="mark" data-mark="arc" aria-hidden />
          {AppConfig.name}
        </a>
        <nav className="nav__links" aria-label={t('nav_label')}>
          <div className="nav__item">
            <a className="nav__link" href="#tools">
              {t('nav_tools')} <Chevron />
            </a>
            <div className="nav__menu">
              <div className="wrap grid">
                {columns.map((tools) => (
                  <div key={tools.map((tool) => tool.id).join('-')} className="menu-col span-4">
                    {tools.map((tool) => (
                      <Link key={tool.id} href={getToolPath(tool.slug)}>
                        {labels[tool.id].name}
                        <span>{labels[tool.id].description}</span>
                      </Link>
                    ))}
                  </div>
                ))}
              </div>
            </div>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="#images">
              {t('nav_images')}
            </a>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="#details">
              {t('nav_details')}
            </a>
          </div>
          <div className="nav__item">
            <a className="nav__link" href="#questions">
              {t('nav_questions')}
            </a>
          </div>
        </nav>
        <div className="nav__actions">
          <Link className="nav__link" href="/" locale={locale === 'vi' ? 'en' : 'vi'}>
            {t('other_language')}
          </Link>
          <a className="btn btn--primary" href="#tools">
            {t('main_action')}
          </a>
        </div>
        <button
          className="nav__toggle"
          type="button"
          aria-expanded="false"
          aria-label={t('menu_label')}
        >
          <svg width="18" height="18" viewBox="0 0 18 18" aria-hidden>
            <path
              d="M2 5h14M2 13h14"
              stroke="currentColor"
              strokeWidth="1.6"
              strokeLinecap="round"
            />
          </svg>
        </button>
      </div>
    </header>
  );
};

const piece = (left: number, top: number, width: number, height: number) => ({
  left: `${left}%`,
  top: `${top}%`,
  width: `${width}%`,
  height: `${height}%`,
});

/**
 * The first screen: the headline, a collage of the tools at work, the main action.
 * @returns The hero section.
 */
export const HomeHero = () => {
  const t = useTranslations('HomePage');
  const tWheel = useTranslations('WheelOfNames');
  const names = tWheel('sample_names').split('\n');

  return (
    <section className="hero hero--triptych" data-enter aria-labelledby="hero-h">
      <div className="wrap">
        <div className="hero-text hero__grid grid">
          <div className="span-3">
            <h1 id="hero-h">{t('hero_title')}</h1>
            <p className="hero__lead">{t('hero_lead')}</p>
          </div>

          <div
            className="ly-collage span-6 start-4"
            // One drawn picture made of live HTML pieces, as the kit's collage needs; an img cannot hold them.
            // oxlint-disable-next-line jsx-a11y/prefer-tag-over-role
            role="img"
            aria-label={t('hero_collage_label')}
          >
            <div className="ly-collage__set is-on">
              <div className="ly-piece pc pc-qr" style={piece(4, 4, 44, 56)}>
                <span className="pc-chip">{t('piece_qr_type')}</span>
                <QrDrawing payload={QR_LINK} className="pc-qr__code" />
                <span className="pc-btn">{t('piece_qr_download')}</span>
              </div>
              <div className="ly-piece pc pc-ip" style={piece(52, 4, 44, 56)}>
                <span className="pc-label">{t('piece_ip_title')}</span>
                <strong className="pc-ip__addr">203.0.113.42</strong>
                <dl className="pc-ip__rows">
                  <div>
                    <dt>{t('piece_ip_version')}</dt>
                    <dd>IPv4</dd>
                  </div>
                  <div>
                    <dt>{t('piece_ip_zone')}</dt>
                    <dd>Asia/Ho_Chi_Minh</dd>
                  </div>
                </dl>
              </div>
              <div className="ly-piece pc pc-convert" style={piece(4, 64, 92, 32)}>
                <div className="pc-row pc-row--head">
                  <b>{t('piece_convert_title')}</b>
                  <span>{t('piece_convert_quality')} 90</span>
                </div>
                <div className="pc-row">
                  <span className="pc-file">beach.png</span>
                  <span className="pc-size">2.4 MB → 612 KB</span>
                  <em>−75%</em>
                </div>
                <div className="pc-row">
                  <span className="pc-file">logo.png</span>
                  <span className="pc-size">184 KB → 41 KB</span>
                  <em>−78%</em>
                </div>
              </div>
            </div>

            <div className="ly-collage__set" aria-hidden>
              <div className="ly-piece pc pc-code" style={piece(4, 4, 92, 56)}>
                <span className="pc-label">{t('piece_code_title')}</span>
                <pre>
                  <code>
                    {'{\n  '}
                    <i>&quot;name&quot;</i>
                    {': '}
                    <b>&quot;my-toolkits&quot;</b>
                    {',\n  '}
                    <i>&quot;tools&quot;</i>
                    {': '}
                    <u>7</u>
                    {',\n  '}
                    <i>&quot;locale&quot;</i>
                    {': '}
                    <b>&quot;vi&quot;</b>
                    {'\n}'}
                  </code>
                </pre>
              </div>
              <div className="ly-piece pc pc-diff" style={piece(4, 64, 92, 32)}>
                <span className="pc-label">{t('piece_diff_title')}</span>
                <p className="pc-diff__old">{t('piece_diff_old')}</p>
                <p className="pc-diff__new">{t('piece_diff_new')}</p>
              </div>
            </div>

            <div className="ly-collage__set" aria-hidden>
              <div className="ly-piece pc pc-wheel" style={piece(4, 4, 92, 56)}>
                <WheelDrawing names={names} className="pc-wheel__disc" />
                <p>
                  <span className="pc-label">{t('piece_wheel_winner')}</span>
                  <strong>{names[0]}</strong>
                </p>
              </div>
              <div className="ly-piece pc pc-md" style={piece(4, 64, 92, 32)}>
                <span className="pc-label">{t('piece_md_title')}</span>
                <strong className="pc-md__h">{t('md_heading')}</strong>
                <ul>
                  <li className="is-done">{t('md_item_one')}</li>
                  <li>{t('md_item_two')}</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="span-3 hero__cta start-10">
            <a className="btn btn--primary" href="#tools">
              {t('main_action')}
              <ButtonArrow />
            </a>
          </div>
        </div>
      </div>
    </section>
  );
};
