export function useNavigationMetrics() {
  const { statusBarHeight = 0 } = uni.getWindowInfo()
  const menu = uni.getMenuButtonBoundingClientRect()
  const navBarHeight =
    menu?.height && menu.top >= statusBarHeight
      ? menu.height + 2 * (menu.top - statusBarHeight)
      : 44
  return { statusBarHeight, navBarHeight, totalHeight: statusBarHeight + navBarHeight }
}
