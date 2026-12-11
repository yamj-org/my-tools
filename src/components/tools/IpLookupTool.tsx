'use client';

import { MapPin, RefreshCw, Search } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { Suspense, use, useState } from 'react';
import { Button } from '@/components/ui/Button';
import { CopyButton } from '@/components/ui/CopyButton';
import { fieldClassName, labelClassName } from '@/components/ui/FieldStyles';
import { toFlagEmoji } from '@/libs/tools/IpInfo';
import { clearIpCache, getIpInfo, getPublicIp } from '@/libs/tools/IpLookup';

const cardClassName = 'rounded-xl border border-zinc-200 p-5 dark:border-zinc-800';

const CardSkeleton = () => (
  <div className={`${cardClassName} h-40 animate-pulse bg-zinc-100 dark:bg-zinc-900`} />
);

const AddressRow = (props: { label: string; address: string | null }) => {
  const t = useTranslations('IpLookup');

  return (
    <div className="flex flex-wrap items-center justify-between gap-2 border-t border-zinc-200 pt-3 dark:border-zinc-800">
      <span className="text-sm text-zinc-500">{props.label}</span>
      <span className="flex items-center gap-2">
        <span className="font-mono text-sm break-all text-zinc-900 dark:text-zinc-100">
          {props.address ?? t('not_detected')}
        </span>
        {props.address && <CopyButton getText={() => props.address ?? ''} />}
      </span>
    </div>
  );
};

const OwnAddresses = () => {
  const t = useTranslations('IpLookup');
  const ownPromise = getIpInfo('');
  const ipv4Promise = getPublicIp(4);
  const ipv6Promise = getPublicIp(6);
  const own = use(ownPromise);
  const ipv4 = use(ipv4Promise);
  const ipv6 = use(ipv6Promise);
  const ownIp = own.status === 'ok' ? own.info.ip : null;
  const mainIp = ipv4 ?? ipv6 ?? ownIp;

  return (
    <section className={`${cardClassName} flex flex-col gap-3`} aria-labelledby="own-ip-title">
      <h2 id="own-ip-title" className="text-sm font-medium text-zinc-500">
        {t('your_ip_title')}
      </h2>
      <p className="font-mono text-3xl font-bold break-all text-zinc-900 sm:text-4xl dark:text-zinc-50">
        {mainIp ?? t('not_detected')}
      </p>
      <AddressRow label={t('ipv4_label')} address={ipv4} />
      <AddressRow label={t('ipv6_label')} address={ipv6} />
    </section>
  );
};

const IpDetails = (props: { query: string }) => {
  const t = useTranslations('IpLookup');
  const result = use(getIpInfo(props.query));

  // Behind localhost or a private network the server only sees a private address,
  // so show the public address the browser reports instead.
  if (props.query === '' && result.status === 'ok' && result.info.isPrivate) {
    const publicIp = use(getPublicIp(4)) ?? use(getPublicIp(6));

    if (publicIp) {
      return <IpDetails query={publicIp} />;
    }
  }

  if (result.status !== 'ok') {
    return (
      <p role="alert" className="text-sm text-red-600 dark:text-red-400">
        {result.status === 'invalid' ? t('invalid_ip') : t('lookup_error')}
      </p>
    );
  }

  const { info } = result;
  const { geo } = info;

  if (!info.ip || info.isPrivate || !geo) {
    return (
      <div className={cardClassName}>
        {info.ip && <p className="mb-2 font-mono font-semibold">{info.ip}</p>}
        <p className="text-sm text-zinc-600 dark:text-zinc-400">
          {info.isPrivate ? t('private_notice') : t('lookup_error')}
        </p>
      </div>
    );
  }

  const hasCoordinates = geo.latitude !== undefined && geo.longitude !== undefined;
  const rows = [
    {
      label: t('country'),
      value: geo.country && `${toFlagEmoji(geo.countryCode ?? '')} ${geo.country}`.trim(),
    },
    { label: t('region'), value: geo.region },
    { label: t('city'), value: geo.city },
    { label: t('postal'), value: geo.postal },
    { label: t('timezone'), value: geo.timezone },
    { label: t('isp'), value: geo.isp },
    { label: t('organization'), value: geo.org },
    { label: t('asn'), value: geo.asn === undefined ? undefined : `AS${geo.asn}` },
    {
      label: t('coordinates'),
      value: hasCoordinates ? `${geo.latitude}, ${geo.longitude}` : undefined,
    },
  ];

  return (
    <section className={cardClassName} aria-labelledby="ip-details-title">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 id="ip-details-title" className="font-semibold text-zinc-900 dark:text-zinc-50">
          {t('details_title', { ip: info.ip })}
        </h2>
        {info.version && (
          <span className="rounded-full bg-blue-50 px-2 py-0.5 text-xs font-medium text-blue-700 dark:bg-blue-950 dark:text-blue-300">
            {t('version_badge', { version: info.version })}
          </span>
        )}
      </div>
      <dl className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {rows.map((row) => (
          <div key={row.label} className="flex justify-between gap-4 text-sm">
            <dt className="text-zinc-500">{row.label}</dt>
            <dd className="text-right font-medium text-zinc-900 dark:text-zinc-100">
              {row.value === undefined || row.value === '' ? t('unknown') : row.value}
            </dd>
          </div>
        ))}
      </dl>
      {hasCoordinates && (
        <a
          href={`https://www.openstreetmap.org/?mlat=${geo.latitude}&mlon=${geo.longitude}#map=10/${geo.latitude}/${geo.longitude}`}
          target="_blank"
          rel="noreferrer noopener"
          className="mt-4 inline-flex items-center gap-1 text-sm text-blue-600 underline-offset-4 hover:underline dark:text-blue-300"
        >
          <MapPin className="size-4" aria-hidden />
          {t('view_map')}
        </a>
      )}
    </section>
  );
};

export const IpLookupTool = () => {
  const t = useTranslations('IpLookup');
  const [draft, setDraft] = useState('');
  const [query, setQuery] = useState('');
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div className="flex flex-col gap-6">
      <Suspense key={`own-${refreshKey}`} fallback={<CardSkeleton />}>
        <OwnAddresses />
      </Suspense>

      <form
        className="flex flex-wrap items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          setQuery(draft.trim());
        }}
      >
        <div className="min-w-64 flex-1">
          <label htmlFor="ip-lookup" className={labelClassName}>
            {t('lookup_label')}
          </label>
          <input
            id="ip-lookup"
            className={`${fieldClassName} font-mono`}
            value={draft}
            placeholder={t('lookup_placeholder')}
            onChange={(event) => {
              setDraft(event.target.value);
            }}
          />
        </div>
        <Button type="submit" variant="primary">
          <Search className="size-4" aria-hidden />
          {t('lookup_button')}
        </Button>
        <Button
          onClick={() => {
            setDraft('');
            setQuery('');
          }}
        >
          {t('my_ip_button')}
        </Button>
        <Button
          onClick={() => {
            clearIpCache();
            setRefreshKey(refreshKey + 1);
          }}
        >
          <RefreshCw className="size-4" aria-hidden />
          {t('refresh_button')}
        </Button>
      </form>

      <Suspense key={`${query}-${refreshKey}`} fallback={<CardSkeleton />}>
        <IpDetails query={query} />
      </Suspense>

      <p className="text-xs text-zinc-500">{t('privacy_note')}</p>
    </div>
  );
};
