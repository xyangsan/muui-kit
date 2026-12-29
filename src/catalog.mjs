// The Vue plugin, declaration generator and preview share these public names.
export const groups = {
  button:'Button ButtonGroup', link:'Link', icon:'Icon', typography:'Typography',
  layout:'Row Col', container:'Container Header Aside Main Footer', card:'Card', divider:'Divider',
  input:'Input InputTag InputOtp', inputnumber:'InputNumber', select:'Select Option Options OptionGroup SelectV2',
  cascader:'Cascader CascaderPanel', radio:'Radio RadioGroup RadioButton', checkbox:'Checkbox CheckboxGroup CheckboxButton',
  switch:'Switch', slider:'Slider', timepicker:'TimePicker TimeSelect', datepicker:'DatePicker DatePickerPanel',
  datetimepicker:'DateTimePicker', upload:'Upload', rate:'Rate', colorpicker:'ColorPicker ColorPickerPanel',
  transfer:'Transfer', form:'Form FormItem', table:'Table TableColumn TableV2', tag:'Tag CheckTag', progress:'Progress',
  tree:'Tree TreeV2', pagination:'Pagination', badge:'Badge', timeline:'Timeline TimelineItem', carousel:'Carousel CarouselItem',
  toast:'Toast', loading:'Loading', popconfirm:'Popconfirm', tooltip:'Tooltip', popover:'Popover',
  navmenu:'NavMenu MenuItem MenuItemGroup SubMenu', tabs:'Tabs TabPane', breadcrumb:'Breadcrumb BreadcrumbItem',
  dropdown:'Dropdown DropdownMenu DropdownItem DropdownGroup', steps:'Steps Step', dialog:'Dialog', drawer:'Drawer',
  notification:'Notification', pageheader:'PageHeader', backtop:'Backtop', affix:'Affix', segmented:'Segmented',
  skeleton:'Skeleton SkeletonItem', image:'Image ImageViewer', descriptions:'Descriptions DescriptionsItem', calendar:'Calendar', avatar:'Avatar AvatarGroup',
  collapse:'Collapse CollapseItem', config:'ConfigProvider'
}
export const components=Object.entries(groups).flatMap(([page,group])=>group.split(' ').map(name=>({
  page,name:'Mu'+name,tag:'mu-'+name.replace(/([a-z])([A-Z])/g,'$1-$2').toLowerCase()
})))
