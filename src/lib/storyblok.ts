import { defineStoryblokBlocks } from '@storyblok/react';
import ButtonBlock from '@/components/bloks/ButtonBlock';
import CardGrid from '@/components/bloks/CardGrid';
import CompanyList from '@/components/bloks/CompanyList';
import HeroHome from '@/components/bloks/HeroHome';
import HeroSub from '@/components/bloks/HeroSub';
import IntroText from '@/components/bloks/IntroText';
import LogoGrid from '@/components/bloks/LogoGrid';
import Page from '@/components/bloks/Page';
import PressList from '@/components/bloks/PressList';
import PressRelease from '@/components/bloks/PressRelease';
import RichTextSection from '@/components/bloks/RichTextSection';
import TeamSection from '@/components/bloks/TeamSection';
import TextImage from '@/components/bloks/TextImage';

/** Storyblok technical block names → React components. */
export const { StoryblokBlock } = defineStoryblokBlocks(() => ({
	components: {
		page: Page,
		press_release: PressRelease,
		hero_home: HeroHome,
		hero_sub: HeroSub,
		intro_text: IntroText,
		text_image: TextImage,
		rich_text: RichTextSection,
		logo_grid: LogoGrid,
		card_grid: CardGrid,
		company_list: CompanyList,
		team_section: TeamSection,
		press_list: { component: PressList, suspense: true },
		button: ButtonBlock,
	},
}));

/** Content types that have their own URL. */
export const ROUTABLE_CONTENT_TYPES = new Set(['page', 'press_release']);
