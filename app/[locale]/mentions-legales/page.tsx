import {getTranslations} from 'next-intl/server';
import {hosting} from '../../../lib/hosting';
import {Link} from '../../../lib/i18n/navigation';
import PageHeader from '../components/PageHeader';

type Props = {params: Promise<{locale: string}>};

export async function generateMetadata({params}: Props) {
  const {locale} = await params;
  const t = await getTranslations({locale});
  return {title: t('legal.title')};
}

// The legal notice French law requires (LCEN, article 1-1, II: an individual who
// publishes without a business may keep their address and telephone number private).
// The data section describes what the code does: keep it true when a cookie, an
// embed or a statistics tool is added.
export default async function LegalNoticePage({params}: Props) {
  const {locale} = await params;
  const t = await getTranslations({locale});

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title={t('legal.title')} />

      <div className="prose-detail">
        <h2>{t('legal.publisher_title')}</h2>
        <p>{t('legal.publisher', {name: 'TODO-OWNER'})}</p>
        <p>{t('legal.publisher_private')}</p>
        <p>
          <Link href="/contact">{t('legal.contact')}</Link>
        </p>

        <h2>{t('legal.hosting_title')}</h2>
        <p>
          <a href={hosting.url}>{hosting.name}</a>, {hosting.address},{' '}
          <span className="whitespace-nowrap">{hosting.phone}</span>
        </p>
        {hosting.outsideEu ? <p>{t('legal.hosting_outside_eu')}</p> : null}

        <h2>{t('legal.content_title')}</h2>
        <p>{t('legal.content')}</p>

        <h2>{t('legal.data_title')}</h2>
        <ul>
          <li>{t('legal.data_none')}</li>
          <li>{t('legal.data_form')}</li>
          <li>{t('legal.data_host', {host: hosting.name})}</li>
          <li>{t('legal.data_browser')}</li>
          <li>{t('legal.data_embeds')}</li>
        </ul>
        <p>
          {t('legal.data_rights')} <a href="https://www.cnil.fr">cnil.fr</a>
        </p>
      </div>
    </div>
  );
}
