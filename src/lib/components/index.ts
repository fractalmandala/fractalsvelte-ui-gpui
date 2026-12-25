import '../styles/index.css';

export { default as Button } from './core/Button.svelte';
export { default as Card } from './core/Card.svelte';
export { default as Input } from './core/Input.svelte';
export { default as TextArea } from './core/TextArea.svelte';
export { default as Label } from './core/Label.svelte';
export { default as Checkbox } from './core/Checkbox.svelte';
export { default as Switch } from './core/Switch.svelte';
export { default as Alert } from './core/Alert.svelte';
export { default as Icon } from './core/Icon.svelte';

export { default as Text } from './typography/Text.svelte';
export { default as Heading } from './typography/Heading.svelte';

export { default as Separator } from './display/Separator.svelte';
export { default as Badge } from './display/Badge.svelte';
export { default as Tag } from './display/Tag.svelte';
export { default as Dot } from './display/Dot.svelte';
export { default as Spinner } from './display/Spinner.svelte';
export { default as Progress } from './display/Progress.svelte';

export { default as IconButton } from './actions/IconButton.svelte';
export { default as CloseButton } from './actions/CloseButton.svelte';

export { default as Select, type SelectOption } from './core/Select.svelte';

export { default as Fieldset } from './forms/Fieldset.svelte';
export { default as Field } from './forms/Field.svelte';
export { default as SearchField } from './forms/SearchField.svelte';
export { default as NumberField } from './forms/NumberField.svelte';
export { default as Slider } from './forms/Slider.svelte';
export { default as RangeSlider } from './forms/RangeSlider.svelte';
export { default as TagInput } from './forms/TagInput.svelte';
export { default as MultiSelect } from './forms/MultiSelect.svelte';

export { default as Avatar, type AvatarStatus, type AvatarShape } from './display/Avatar.svelte';
export { default as AvatarGroup, type AvatarItem } from './display/AvatarGroup.svelte';
export { default as Banner } from './display/Banner.svelte';
export { default as AnimatedCounter } from './display/AnimatedCounter.svelte';
export { default as Kbd } from './display/Kbd.svelte';
export { default as Skeleton } from './display/Skeleton.svelte';
export { default as Stamp, type StampPosition } from './display/Stamp.svelte';
export { default as Status } from './display/Status.svelte';
export { default as Ribbon, type RibbonPosition } from './display/Ribbon.svelte';
export { default as Meter, type MeterZone } from './display/Meter.svelte';
export { default as Image } from './display/Image.svelte';
export { default as Table } from './display/Table.svelte';
export { default as Datatable } from './display/Datatable.svelte';

export { default as Container, type ContainerSize } from './layout/Container.svelte';
export { default as Stack } from './layout/Stack.svelte';
export { default as Grid } from './layout/Grid.svelte';
export { default as Resizable, type SplitCollapse } from './layout/Resizable.svelte';
export { default as ClickableCard } from './layout/ClickableCard.svelte';
export { default as SelectableCard, type SelectableCardType, type IndicatorPosition } from './layout/SelectableCard.svelte';

export { default as Blockquote } from './typography/Blockquote.svelte';
export { default as Code } from './typography/Code.svelte';
export { default as Collapsible } from './typography/Collapsible.svelte';

export { default as AlertDialog } from './core/AlertDialog.svelte';
export { default as Combobox } from './core/Combobox.svelte';
export { default as Command, type CommandItem, type CommandGroup } from './core/Command.svelte';
export { default as CopyButton } from './actions/CopyButton.svelte';

export { default as FileUpload, type DroppedFile } from './forms/FileUpload.svelte';
export { default as PinInput } from './forms/PinInput.svelte';
export { default as ColorPicker } from './forms/ColorPicker.svelte';
export { default as Fader } from './forms/Fader.svelte';
export { default as RotaryDial } from './forms/RotaryDial.svelte';
export { default as XYPad } from './forms/XYPad.svelte';

export { default as EmptyState } from './blocks/EmptyState.svelte';
export { default as FeatureGrid, type Feature } from './blocks/FeatureGrid.svelte';
export { default as ChatBubble, type ChatRole, type ChatStatus } from './blocks/ChatBubble.svelte';
export { default as Waveform } from './blocks/Waveform.svelte';
export { default as Carousel } from './blocks/Carousel.svelte';
export { default as Video } from './blocks/Video.svelte';
export { default as Canvas } from './blocks/Canvas.svelte';
export { default as Flow } from './blocks/Flow.svelte';
export { default as BeforeAfter } from './blocks/BeforeAfter.svelte';

export { default as Tabs, type TabItem, type TabsVariant } from './navigation/Tabs.svelte';
export { default as Breadcrumb, type BreadcrumbItem } from './navigation/Breadcrumb.svelte';
export { default as Pagination } from './navigation/Pagination.svelte';
export { default as SegmentedControl, type SegmentedOption } from './navigation/SegmentedControl.svelte';
export { default as Stepper, type StepItem, type StepStatus } from './navigation/Stepper.svelte';
export { default as SideNav, type SideNavItem } from './navigation/SideNav.svelte';
export { default as TopNav, type NavItem, type TopNavVariant } from './navigation/TopNav.svelte';
export { default as AppShell } from './navigation/AppShell.svelte';
export { default as Header } from './navigation/Header.svelte';
export { default as BottomNav, type BottomNavItem } from './navigation/BottomNav.svelte';
export { default as MobileNav, type MobileNavPosition } from './navigation/MobileNav.svelte';
export { default as Tree, type TreeItem } from './navigation/Tree.svelte';

export { default as Modal } from './core/Modal.svelte';
export { default as Dialog } from './core/Dialog.svelte';
export { default as Drawer } from './core/Drawer.svelte';
export { default as Toast } from './core/Toast.svelte';
export { default as DropdownMenu } from './core/DropdownMenu.svelte';
export { default as ContextMenu } from './core/ContextMenu.svelte';
export { default as ToastStack, type ToastItem } from './overlays/ToastStack.svelte';
export { default as Menu, type MenuEntry } from './overlays/Menu.svelte';
export {
	default as Tooltip,
	type TooltipAlign,
	type TooltipProps,
	type TooltipSide,
	type TooltipWidth
} from './overlays/Tooltip.svelte';
export {
	default as ScrollArea,
	type ScrollAreaOrientation,
	type ScrollAreaProps,
	type ScrollAreaScrollbars,
	type ScrollAreaType
} from './layout/ScrollArea.svelte';

export {
	default as Accordion,
	type AccordionGap,
	type AccordionItem,
	type AccordionType
} from './display/Accordion.svelte';
export { default as Toolbar, type ToolbarProps, type ToolbarItem, type ToolbarTone } from './navigation/Toolbar.svelte';
export { default as TextShimmer } from './typography/TextShimmer.svelte';
export { default as TextReveal } from './typography/TextReveal.svelte';
export { default as TextMorph } from './typography/TextMorph.svelte';
export {
	default as RadioGroup,
	type RadioGroupItemData,
	type RadioGroupProps
} from './forms/RadioGroup.svelte';
export {
	default as ChipGroup,
	type ChipGroupItemData,
	type ChipGroupProps
} from './forms/ChipGroup.svelte';



export {
	default as Toggle,
	type ToggleProps,
	type ToggleSize,
	type ToggleTone,
	type ToggleVariant
} from './forms/Toggle.svelte';
export {
	default as ToggleGroup,
	type ToggleGroupItemData,
	type ToggleGroupProps,
	type ToggleGroupType
} from './forms/ToggleGroup.svelte';

// Deprecated aliases — the pre-canonical GPUI export names. Use the canonical
// family name instead; these re-export the same component and remain for compatibility.
export { default as Counter } from './display/AnimatedCounter.svelte';
export { default as CommandPalette } from './core/Command.svelte';
export { default as FormField } from './forms/Field.svelte';
export { default as FlowCanvas } from './blocks/Flow.svelte';
export { default as Img } from './display/Image.svelte';
export { default as MenuList } from './overlays/Menu.svelte';
export { default as NumberInput } from './forms/NumberField.svelte';
export { default as SplitPane } from './layout/Resizable.svelte';
export { default as SearchInput } from './forms/SearchField.svelte';
export { default as Divider } from './display/Separator.svelte';
export { default as TreeList } from './navigation/Tree.svelte';
export { default as PasswordField } from './forms/PasswordField.svelte';
export {
	default as PhoneInput,
	type PhoneInputProps,
	type PhoneInputDetails
} from './forms/PhoneInput.svelte';
export {
	default as Frame,
	type FrameProps,
	type FrameRatio,
	type FrameSurface,
	type FrameShape,
	type FrameCaptionAlign,
	FRAME_RATIO_CLASSES
} from './layout/Frame.svelte';
export {
	default as AspectRatio,
	type AspectRatioProps,
	type AspectRatioShape
} from './layout/AspectRatio.svelte';
export {
	default as Popover,
	type PopoverProps,
	type PopoverWidth,
	type PopoverSide,
	type PopoverAlign,
	type PopoverContentHandle
} from './overlays/Popover.svelte';
export {
	default as Listbox,
	type ListboxOption,
	type ListboxMaxHeight,
	type ListboxTextColor
} from './forms/Listbox.svelte';
export {
	default as SplitButton,
	type SplitButtonItem,
	type SplitButtonTone
} from './actions/SplitButton.svelte';
export {
	default as ThemeSwitch,
	type ThemeSwitchProps,
	type ThemeMode,
	type ThemeResolution,
	THEME_MODES
} from './core/ThemeSwitch.svelte';
export {
	default as ShortcutRecorder,
	type ShortcutRecorderProps,
	type ShortcutChord,
	type ShortcutPlatform,
	type ShortcutPlatformTarget,
	type ShortcutModifier,
	SHORTCUT_PLATFORMS,
	SHORTCUT_MODIFIERS,
	keyLabel,
	buildChord,
	parseChord
} from './actions/ShortcutRecorder.svelte';
export {
	default as HoverCard,
	type HoverCardProps,
	type HoverCardWidth,
	type HoverCardSide,
	type HoverCardAlign,
	type HoverCardContentHandle
} from './overlays/HoverCard.svelte';
export {
	default as RatingGroup,
	type RatingGroupProps,
	type RatingGroupTone,
	type RatingGroupSize,
	type RatingItemState
} from './forms/RatingGroup.svelte';
export {
	default as InlineEdit,
	type InlineEditProps,
	type InlineEditPhase,
	type InlineEditBlur,
	type InlineEditVariant
} from './forms/InlineEdit.svelte';
export {
	default as Autocomplete,
	type AutocompleteOption,
	type AutocompleteContentWidth,
	type AutocompleteProps
} from './forms/Autocomplete.svelte';
export {
	default as Calendar,
	type CalendarDateValue,
	type CalendarSelection,
	type CalendarWeekdayFormat,
	type CalendarSurface,
	type CalendarMonthFormat,
	type CalendarYearFormat,
	type CalendarProps,
	dayBoxPx,
	compareDates,
	isSameDate,
	daysInMonth,
	todayDate,
	weekdayOf,
	addDays,
	addMonths,
	startOfMonth,
	isoDate,
	formatMonthName,
	formatYearNum
} from './forms/Calendar.svelte';
export {
	default as RangeCalendar,
	type CalendarRangeValue,
	type RangeCalendarProps,
	diffDays
} from './forms/RangeCalendar.svelte';
export {
	default as DateField,
	type DateFieldSegmentPart,
	type DateFieldPart,
	type DateFieldValue,
	type DateFieldGranularity,
	type DateFieldProps
} from './forms/DateField.svelte';
export {
	default as Graphs,
	type GraphsTone,
	type GraphsOrientation,
	type GraphsHeight,
	type GraphsBarHeight,
	type GraphsRingSize,
	type GraphsDatum,
	type GraphsStackSegment,
	type GraphsStackRow,
	type GraphsBulletRange,
	type GraphsBulletDatum,
	type GraphsGaugeDatum,
	type GraphsLegendItem,
	type GraphsProps,
	GRAPHS_SERIES_TONES,
	defaultGraphsFormat
} from './display/Graphs.svelte';
export {
	default as Menubar,
	type MenubarTone,
	type MenubarOverlaySurface,
	type MenubarSide,
	type MenubarAlign,
	type MenubarWidth,
	type MenubarItemData,
	type MenubarMenuData,
	type MenubarProps
} from './navigation/Menubar.svelte';
export {
	default as NavigationMenu,
	type NavigationMenuSurface,
	type NavigationMenuWidth,
	type NavigationMenuTone,
	type NavigationMenuLinkData,
	type NavigationMenuItemData,
	type NavigationMenuProps
} from './navigation/NavigationMenu.svelte';
export {
	default as MentionInput,
	type MentionOption,
	type MentionPlacement,
	type MentionPopupMaxHeight,
	type MentionTextColor,
	type MentionSelection,
	type MentionInputProps
} from './forms/MentionInput.svelte';
export {
	default as TimeField,
	type TimeFieldSegmentPart,
	type TimeFieldPart,
	type TimeFieldValue,
	type TimeFieldGranularity,
	type TimeFieldProps
} from './forms/TimeField.svelte';
export {
	default as DateRangeField,
	type DateRangeValue,
	type DateRangeFieldProps
} from './forms/DateRangeField.svelte';
export {
	default as TimeRangeField,
	type TimeRangeValue,
	type TimeRangeFieldProps
} from './forms/TimeRangeField.svelte';
// DateRangePicker.svelte declares its own structurally identical `DateRangeValue`; the barrel
// exports that name once, from DateRangeField.
export {
	default as DatePicker,
	type DatePickerValue,
	type DatePickerProps
} from './forms/DatePicker.svelte';
export {
	default as DateRangePicker,
	type DateRangePickerValue,
	type DateRangePickerProps
} from './forms/DateRangePicker.svelte';
export {
	default as Timeline,
	type TimelineLine,
	type TimelineMarkerStyle,
	type TimelineSpacing,
	type TimelineTone,
	type TimelineTitleLevel,
	type TimelineTitleWeight,
	type TimelineSurface,
	type TimelineShape,
	type TimelinePad,
	type TimelineGap,
	type TimelineTextColor,
	type TimelineEntry,
	type TimelineEntryState,
	type TimelineProps
} from './display/Timeline.svelte';
export {
	default as LinkPreview,
	type LinkPreviewSide,
	type LinkPreviewAlign,
	type LinkPreviewWidth,
	type LinkPreviewSurface,
	type LinkPreviewActor,
	type LinkPreviewCard,
	type LinkPreviewHandle,
	type LinkPreviewProps
} from './overlays/LinkPreview.svelte';
export {
	default as NotificationCenter,
	type NotificationCenterFilter,
	type NotificationCenterCount,
	type NotificationCenterMaxHeight,
	type NotificationCenterSide,
	type NotificationCenterAlign,
	type NotificationCenterWidth,
	type NotificationCenterPanelSurface,
	type NotificationCenterActor,
	type NotificationCenterEntry,
	type NotificationCenterHandle,
	type NotificationCenterProps
} from './overlays/NotificationCenter.svelte';
export {
	default as SwipeActions,
	type SwipeActionTone,
	type SwipeActionSide,
	type SwipeReveal,
	type SwipeGap,
	type SwipeAction,
	type SwipeRow
} from './actions/SwipeActions.svelte';
export {
	default as Waterfall,
	type WaterfallLevelData,
	type WaterfallSide,
	type WaterfallProps
} from './display/Waterfall.svelte';
export {
	default as InViewTitle,
	type InViewTitleVariant,
	type InViewSpring,
	type InViewTag,
	type InViewTitleProps
} from './typography/InViewTitle.svelte';
export {
	default as ImageCropper,
	type CropperFrame,
	type CropperAspect,
	type CropperRotate,
	type CropperCorner,
	type CropperBox,
	type CropperCrop,
	type CropperHandleSizeKey
} from './blocks/ImageCropper.svelte';
