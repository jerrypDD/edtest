import { defineStoryblokBlocks } from '@storyblok/react';
import ButtonBlock from '@/components/bloks/ButtonBlock';
import CardGrid from '@/components/bloks/CardGrid';
import CompanyList from '@/components/bloks/CompanyList';
import HeroHome from '@/components/bloks/HeroHome';
import HeroSub from '@/components/bloks/HeroSub';
import IntroText from '@/components/bloks/IntroText';
import JobList from '@/components/bloks/JobList';
import JobPosition from '@/components/bloks/JobPosition';
import LogoGrid from '@/components/bloks/LogoGrid';
import Page from '@/components/bloks/Page';
import PressList from '@/components/bloks/PressList';
import RichTextSection from '@/components/bloks/RichTextSection';
import TeamSection from '@/components/bloks/TeamSection';
import TextImage from '@/components/bloks/TextImage';

/** Storyblok technical block names → React components. */
export const { StoryblokBlock } = defineStoryblokBlocks(() => ({
	components: {
		page: Page,
		job_position: JobPosition,
		hero_home: HeroHome,
		hero_sub: HeroSub,
		intro_text: IntroText,
		text_image: TextImage,
		rich_text: RichTextSection,
		logo_grid: LogoGrid,
		card_grid: CardGrid,
		company_list: CompanyList,
		team_section: TeamSection,
		press_list: PressList,
		job_list: JobList,
		button: ButtonBlock,
	},
}));

/** Content types that have their own URL. */
export const ROUTABLE_CONTENT_TYPES = new Set(['page', 'job_position']);
