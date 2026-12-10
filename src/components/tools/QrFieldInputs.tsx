import { useTranslations } from 'next-intl';
import { Checkbox } from '@/components/ui/Checkbox';
import { fieldClassName, labelClassName } from '@/components/ui/FieldStyles';
import type { QrFieldName, QrFields, QrType } from '@/libs/tools/QrPayload';
import { QR_TYPE_FIELDS } from '@/libs/tools/QrPayload';

type InputKind = 'text' | 'textarea' | 'email' | 'tel' | 'url' | 'number' | 'datetime-local';

const INPUT_KINDS: Partial<Record<QrFieldName, InputKind>> = {
  url: 'url',
  website: 'url',
  text: 'textarea',
  body: 'textarea',
  message: 'textarea',
  email: 'email',
  phone: 'tel',
  latitude: 'number',
  longitude: 'number',
  start: 'datetime-local',
  end: 'datetime-local',
};

export const QrFieldInputs = (props: {
  type: QrType;
  fields: QrFields;
  onChange: (name: QrFieldName, value: string) => void;
}) => {
  const t = useTranslations('QrCode');

  const labels: Record<QrFieldName, string> = {
    url: t('field_url'),
    text: t('field_text'),
    email: t('field_email'),
    subject: t('field_subject'),
    body: t('field_body'),
    phone: t('field_phone'),
    message: t('field_message'),
    ssid: t('field_ssid'),
    password: t('field_password'),
    encryption: t('field_encryption'),
    hidden: t('field_hidden'),
    firstName: t('field_first_name'),
    lastName: t('field_last_name'),
    organization: t('field_organization'),
    website: t('field_website'),
    latitude: t('field_latitude'),
    longitude: t('field_longitude'),
    title: t('field_title'),
    location: t('field_location'),
    start: t('field_start'),
    end: t('field_end'),
  };

  return (
    <div className="grid gap-4 sm:grid-cols-2">
      {QR_TYPE_FIELDS[props.type].map((name) => {
        const id = `qr-${props.type}-${name}`;
        const value = props.fields[name] ?? '';
        const kind = INPUT_KINDS[name] ?? 'text';

        if (name === 'hidden') {
          return (
            <div key={name} className="flex items-end pb-2">
              <Checkbox
                label={labels.hidden}
                checked={value === 'true'}
                onChange={(checked) => {
                  props.onChange(name, checked ? 'true' : '');
                }}
              />
            </div>
          );
        }

        if (name === 'encryption') {
          return (
            <div key={name}>
              <label htmlFor={id} className={labelClassName}>
                {labels.encryption}
              </label>
              <select
                id={id}
                className={fieldClassName}
                value={value === '' ? 'WPA' : value}
                onChange={(event) => {
                  props.onChange(name, event.target.value);
                }}
              >
                <option value="WPA">{t('encryption_wpa')}</option>
                <option value="WEP">{t('encryption_wep')}</option>
                <option value="nopass">{t('encryption_none')}</option>
              </select>
            </div>
          );
        }

        return (
          <div key={name} className={kind === 'textarea' ? 'sm:col-span-2' : undefined}>
            <label htmlFor={id} className={labelClassName}>
              {labels[name]}
            </label>
            {kind === 'textarea' ? (
              <textarea
                id={id}
                className={`${fieldClassName} h-28`}
                value={value}
                onChange={(event) => {
                  props.onChange(name, event.target.value);
                }}
              />
            ) : (
              <input
                id={id}
                type={kind}
                step={kind === 'number' ? 'any' : undefined}
                className={fieldClassName}
                value={value}
                onChange={(event) => {
                  props.onChange(name, event.target.value);
                }}
              />
            )}
          </div>
        );
      })}
    </div>
  );
};
