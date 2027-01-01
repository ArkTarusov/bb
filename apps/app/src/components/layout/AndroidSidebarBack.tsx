import { useLayoutEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAndroidBack } from "@bb/shared-ui/hooks/use-android-back";
import { useSidebar } from "@/components/ui/sidebar";
import { useRouteState } from "@/hooks/useRouteState";
import { getRootComposeRoutePath } from "@/lib/route-paths";

export function AndroidSidebarBack() {
  const { threadId } = useRouteState();
  const navigate = useNavigate();
  const {
    isCompactViewport,
    open,
    setOpen,
    openMobile,
    openMobileSidebar,
    closeMobileSidebar,
  } = useSidebar();
  const openedFromThread = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!isCompactViewport || !openMobile) openedFromThread.current = null;
  }, [isCompactViewport, openMobile]);

  const goHome = () => {
    void navigate(getRootComposeRoutePath(), { replace: true });
  };

  useAndroidBack(
    threadId !== undefined,
    () => {
      if (isCompactViewport) {
        openedFromThread.current = threadId ?? null;
        openMobileSidebar();
      } else if (!open) {
        setOpen(true);
      } else {
        goHome();
      }
    },
    "route",
  );

  useAndroidBack(isCompactViewport && openMobile, () => {
    closeMobileSidebar();
    if (openedFromThread.current === threadId) goHome();
  });

  return null;
}
