import Page, { meta } from '../../components/Page';
import ROUTES from '../../content/routes.json';

export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(ROUTES).filter(r => r !== 'index').map(page => ({ page })); }
export async function generateMetadata({ params }) { const { page } = await params; return meta(page); }
export default async function Route({ params }) { const { page } = await params; return <Page route={page} />; }
