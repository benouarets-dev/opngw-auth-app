// Compile-time check that every platform variant implements the same props.
// Never imported at runtime.

import type * as BottomSheetAndroid from "./bottom-sheet.android"
import type * as BottomSheetIos from "./bottom-sheet.ios"
import type * as ButtonAndroid from "./button.android"
import type * as ButtonIos from "./button.ios"
import type * as EmptyStateAndroid from "./empty-state.android"
import type * as EmptyStateIos from "./empty-state.ios"
import type * as FabAndroid from "./fab.android"
import type * as FabIos from "./fab.ios"
import type * as GlassCardAndroid from "./glass-card.android"
import type * as GlassCardIos from "./glass-card.ios"
import type * as IconButtonAndroid from "./icon-button.android"
import type * as IconButtonIos from "./icon-button.ios"
import type * as ListAndroid from "./list.android"
import type * as ListIos from "./list.ios"
import type * as MetricTileAndroid from "./metric-tile.android"
import type * as MetricTileIos from "./metric-tile.ios"
import type * as ProgressBarAndroid from "./progress-bar.android"
import type * as ProgressBarIos from "./progress-bar.ios"
import type * as SearchBarAndroid from "./search-bar.android"
import type * as SearchBarIos from "./search-bar.ios"
import type * as SegmentedAndroid from "./segmented-control.android"
import type * as SegmentedIos from "./segmented-control.ios"
import type * as StatusBadgeAndroid from "./status-badge.android"
import type * as StatusBadgeIos from "./status-badge.ios"
import type * as ToolbarAndroid from "./toolbar.android"
import type * as ToolbarIos from "./toolbar.ios"
import type * as FormAndroid from "./form.android"
import type * as FormIos from "./form.ios"
import type * as GaugeAndroid from "./gauge.android"
import type * as GaugeIos from "./gauge.ios"
import type * as ChipGroupAndroid from "./chip-group.android"
import type * as ChipGroupIos from "./chip-group.ios"
import type * as BannerAndroid from "./banner.android"
import type * as BannerIos from "./banner.ios"
import type * as AvatarAndroid from "./avatar.android"
import type * as AvatarIos from "./avatar.ios"
import type * as StatusHeroAndroid from "./status-hero.android"
import type * as StatusHeroIos from "./status-hero.ios"
import type * as MetricRowAndroid from "./metric-row.android"
import type * as MetricRowIos from "./metric-row.ios"
import type * as DateRowAndroid from "./date-row.android"
import type * as DateRowIos from "./date-row.ios"
import type * as LoadingStateAndroid from "./loading-state.android"
import type * as LoadingStateIos from "./loading-state.ios"
import type * as TimelineAndroid from "./timeline.android"
import type * as TimelineIos from "./timeline.ios"
import type * as ConfirmDialogAndroid from "./confirm-dialog.android"
import type * as ConfirmDialogIos from "./confirm-dialog.ios"
import type * as DisclosureAndroid from "./disclosure.android"
import type * as DisclosureIos from "./disclosure.ios"
import type * as CodeBlockAndroid from "./code-block.android"
import type * as CodeBlockIos from "./code-block.ios"
import type * as MenuButtonAndroid from "./menu-button.android"
import type * as MenuButtonIos from "./menu-button.ios"
import type * as DetailListAndroid from "./detail-list.android"
import type * as DetailListIos from "./detail-list.ios"
import type * as SkeletonAndroid from "./skeleton.android"
import type * as SkeletonIos from "./skeleton.ios"
import type * as ToastAndroid from "./toast.android"
import type * as ToastIos from "./toast.ios"
import type * as SparklineAndroid from "./sparkline.android"
import type * as SparklineIos from "./sparkline.ios"
import type * as ShareButtonAndroid from "./share-button.android"
import type * as ShareButtonIos from "./share-button.ios"
import type * as CarouselAndroid from "./carousel.android"
import type * as CarouselIos from "./carousel.ios"
import type * as StepIndicatorAndroid from "./step-indicator.android"
import type * as StepIndicatorIos from "./step-indicator.ios"
import type * as InfoButtonAndroid from "./info-button.android"
import type * as InfoButtonIos from "./info-button.ios"
import type * as LegendAndroid from "./legend.android"
import type * as LegendIos from "./legend.ios"
import type * as LogViewAndroid from "./log-view.android"
import type * as LogViewIos from "./log-view.ios"
import type * as Fallback from "./index"

type Same<A extends (...args: never[]) => unknown, B extends (...args: never[]) => unknown> =
  [Parameters<A>] extends [Parameters<B>]
    ? [Parameters<B>] extends [Parameters<A>]
      ? true
      : false
    : false
type Check<T extends true> = T

export type Parity = [
  Check<Same<typeof GlassCardIos.GlassCard, typeof Fallback.GlassCard>>,
  Check<Same<typeof GlassCardAndroid.GlassCard, typeof Fallback.GlassCard>>,
  Check<Same<typeof ButtonIos.Button, typeof Fallback.Button>>,
  Check<Same<typeof ButtonAndroid.Button, typeof Fallback.Button>>,
  Check<Same<typeof IconButtonIos.IconButton, typeof Fallback.IconButton>>,
  Check<Same<typeof IconButtonAndroid.IconButton, typeof Fallback.IconButton>>,
  Check<Same<typeof FabIos.FAB, typeof Fallback.FAB>>,
  Check<Same<typeof FabAndroid.FAB, typeof Fallback.FAB>>,
  Check<Same<typeof ListIos.ListScreen, typeof Fallback.ListScreen>>,
  Check<Same<typeof ListAndroid.ListScreen, typeof Fallback.ListScreen>>,
  Check<Same<typeof ListIos.ListSection, typeof Fallback.ListSection>>,
  Check<Same<typeof ListAndroid.ListSection, typeof Fallback.ListSection>>,
  Check<Same<typeof ListIos.ListRow, typeof Fallback.ListRow>>,
  Check<Same<typeof ListAndroid.ListRow, typeof Fallback.ListRow>>,
  Check<Same<typeof StatusBadgeIos.StatusBadge, typeof Fallback.StatusBadge>>,
  Check<Same<typeof StatusBadgeAndroid.StatusBadge, typeof Fallback.StatusBadge>>,
  Check<Same<typeof MetricTileIos.MetricTile, typeof Fallback.MetricTile>>,
  Check<Same<typeof MetricTileAndroid.MetricTile, typeof Fallback.MetricTile>>,
  Check<Same<typeof SegmentedIos.SegmentedControl, typeof Fallback.SegmentedControl>>,
  Check<Same<typeof SegmentedAndroid.SegmentedControl, typeof Fallback.SegmentedControl>>,
  Check<Same<typeof SearchBarIos.SearchBar, typeof Fallback.SearchBar>>,
  Check<Same<typeof SearchBarAndroid.SearchBar, typeof Fallback.SearchBar>>,
  Check<Same<typeof BottomSheetIos.BottomSheet, typeof Fallback.BottomSheet>>,
  Check<Same<typeof BottomSheetAndroid.BottomSheet, typeof Fallback.BottomSheet>>,
  Check<Same<typeof ToolbarIos.Toolbar, typeof Fallback.Toolbar>>,
  Check<Same<typeof ToolbarAndroid.Toolbar, typeof Fallback.Toolbar>>,
  Check<Same<typeof EmptyStateIos.EmptyState, typeof Fallback.EmptyState>>,
  Check<Same<typeof EmptyStateAndroid.EmptyState, typeof Fallback.EmptyState>>,
  Check<Same<typeof ProgressBarIos.ProgressBar, typeof Fallback.ProgressBar>>,
  Check<Same<typeof ProgressBarAndroid.ProgressBar, typeof Fallback.ProgressBar>>,
  Check<Same<typeof FormIos.TextFieldRow, typeof Fallback.TextFieldRow>>,
  Check<Same<typeof FormAndroid.TextFieldRow, typeof Fallback.TextFieldRow>>,
  Check<Same<typeof FormIos.SliderRow, typeof Fallback.SliderRow>>,
  Check<Same<typeof FormAndroid.SliderRow, typeof Fallback.SliderRow>>,
  Check<Same<typeof FormIos.StepperRow, typeof Fallback.StepperRow>>,
  Check<Same<typeof FormAndroid.StepperRow, typeof Fallback.StepperRow>>,
  Check<Same<typeof GaugeIos.Gauge, typeof Fallback.Gauge>>,
  Check<Same<typeof GaugeAndroid.Gauge, typeof Fallback.Gauge>>,
  Check<Same<typeof ChipGroupIos.ChipGroup, typeof Fallback.ChipGroup>>,
  Check<Same<typeof ChipGroupAndroid.ChipGroup, typeof Fallback.ChipGroup>>,
  Check<Same<typeof BannerIos.Banner, typeof Fallback.Banner>>,
  Check<Same<typeof BannerAndroid.Banner, typeof Fallback.Banner>>,
  Check<Same<typeof AvatarIos.Avatar, typeof Fallback.Avatar>>,
  Check<Same<typeof AvatarAndroid.Avatar, typeof Fallback.Avatar>>,
  Check<Same<typeof StatusHeroIos.StatusHero, typeof Fallback.StatusHero>>,
  Check<Same<typeof StatusHeroAndroid.StatusHero, typeof Fallback.StatusHero>>,
  Check<Same<typeof MetricRowIos.MetricRow, typeof Fallback.MetricRow>>,
  Check<Same<typeof MetricRowAndroid.MetricRow, typeof Fallback.MetricRow>>,
  Check<Same<typeof DateRowIos.DateRow, typeof Fallback.DateRow>>,
  Check<Same<typeof DateRowAndroid.DateRow, typeof Fallback.DateRow>>,
  Check<Same<typeof LoadingStateIos.LoadingState, typeof Fallback.LoadingState>>,
  Check<Same<typeof LoadingStateAndroid.LoadingState, typeof Fallback.LoadingState>>,
  Check<Same<typeof TimelineIos.Timeline, typeof Fallback.Timeline>>,
  Check<Same<typeof TimelineAndroid.Timeline, typeof Fallback.Timeline>>,
  Check<Same<typeof ConfirmDialogIos.ConfirmDialog, typeof Fallback.ConfirmDialog>>,
  Check<Same<typeof ConfirmDialogAndroid.ConfirmDialog, typeof Fallback.ConfirmDialog>>,
  Check<Same<typeof DisclosureIos.Disclosure, typeof Fallback.Disclosure>>,
  Check<Same<typeof DisclosureAndroid.Disclosure, typeof Fallback.Disclosure>>,
  Check<Same<typeof CodeBlockIos.CodeBlock, typeof Fallback.CodeBlock>>,
  Check<Same<typeof CodeBlockAndroid.CodeBlock, typeof Fallback.CodeBlock>>,
  Check<Same<typeof MenuButtonIos.MenuButton, typeof Fallback.MenuButton>>,
  Check<Same<typeof MenuButtonAndroid.MenuButton, typeof Fallback.MenuButton>>,
  Check<Same<typeof DetailListIos.DetailList, typeof Fallback.DetailList>>,
  Check<Same<typeof DetailListAndroid.DetailList, typeof Fallback.DetailList>>,
  Check<Same<typeof SkeletonIos.Skeleton, typeof Fallback.Skeleton>>,
  Check<Same<typeof SkeletonAndroid.Skeleton, typeof Fallback.Skeleton>>,
  Check<Same<typeof ToastIos.Toast, typeof Fallback.Toast>>,
  Check<Same<typeof ToastAndroid.Toast, typeof Fallback.Toast>>,
  Check<Same<typeof SparklineIos.Sparkline, typeof Fallback.Sparkline>>,
  Check<Same<typeof SparklineAndroid.Sparkline, typeof Fallback.Sparkline>>,
  Check<Same<typeof ShareButtonIos.ShareButton, typeof Fallback.ShareButton>>,
  Check<Same<typeof ShareButtonAndroid.ShareButton, typeof Fallback.ShareButton>>,
  Check<Same<typeof CarouselIos.Carousel, typeof Fallback.Carousel>>,
  Check<Same<typeof CarouselAndroid.Carousel, typeof Fallback.Carousel>>,
  Check<Same<typeof StepIndicatorIos.StepIndicator, typeof Fallback.StepIndicator>>,
  Check<Same<typeof StepIndicatorAndroid.StepIndicator, typeof Fallback.StepIndicator>>,
  Check<Same<typeof InfoButtonIos.InfoButton, typeof Fallback.InfoButton>>,
  Check<Same<typeof InfoButtonAndroid.InfoButton, typeof Fallback.InfoButton>>,
  Check<Same<typeof LegendIos.Legend, typeof Fallback.Legend>>,
  Check<Same<typeof LegendAndroid.Legend, typeof Fallback.Legend>>,
  Check<Same<typeof LogViewIos.LogView, typeof Fallback.LogView>>,
  Check<Same<typeof LogViewAndroid.LogView, typeof Fallback.LogView>>,
]
