window.bankDetailFit = (() => {
    let root = null;
    let panel = null;
    let content = null;
    let dotNetRef = null;
    let resizeObserver = null;
    let resizeHandler = null;

    const syncObservedTargets = () => {
        if (!resizeObserver) {
            return;
        }

        const nextPanel = root?.querySelector('[data-testid="bank-detail-tabpanel"]') ?? null;
        if (nextPanel !== panel) {
            if (panel) {
                resizeObserver.unobserve(panel);
            }

            panel = nextPanel;
            if (panel) {
                resizeObserver.observe(panel);
            }
        }

        const nextContent = panel?.querySelector(".scene-content") ?? null;
        if (nextContent !== content) {
            if (content) {
                resizeObserver.unobserve(content);
            }

            content = nextContent;
            if (content) {
                resizeObserver.observe(content);
            }
        }
    };

    const computeFit = () => {
        if (!root) {
            return { density: "fit-compact", scale: 1 };
        }

        if (window.matchMedia("(max-width: 768px)").matches) {
            return { density: "fit-mobile", scale: 1 };
        }

        syncObservedTargets();
        if (!panel) {
            return { density: "fit-compact", scale: 1 };
        }

        const contentElement = panel.querySelector(".scene-content") ?? panel.firstElementChild;
        const availableHeight = panel.clientHeight;
        const contentHeight = contentElement ? contentElement.scrollHeight : panel.scrollHeight;

        if (availableHeight <= 0 || contentHeight <= 0) {
            return { density: "fit-compact", scale: 1 };
        }

        const ratio = availableHeight / contentHeight;
        const scale = Math.min(1, ratio);
        if (ratio >= 1) {
            return { density: "fit-comfortable", scale: 1 };
        }

        if (ratio >= 0.88) {
            return { density: "fit-compact", scale };
        }

        return { density: "fit-tight", scale };
    };

    const notify = () => {
        if (!dotNetRef) {
            return;
        }

        const fit = computeFit();
        if (panel) {
            panel.style.setProperty("--bd-fit-scale-dynamic", fit.scale.toFixed(3));
        }

        dotNetRef.invokeMethodAsync("OnFitDensityChanged", fit.density);
    };

    return {
        initialize(rootId, ref) {
            this.dispose();

            root = document.getElementById(rootId);
            dotNetRef = ref;
            if (!root) {
                return;
            }

            resizeObserver = new ResizeObserver(() => notify());
            resizeObserver.observe(root);
            syncObservedTargets();

            resizeHandler = () => notify();
            window.addEventListener("resize", resizeHandler, { passive: true });

            requestAnimationFrame(() => notify());
        },

        refresh(rootId) {
            if (rootId) {
                root = document.getElementById(rootId);
            }

            syncObservedTargets();
            notify();
        },

        dispose() {
            if (resizeObserver) {
                if (root) {
                    resizeObserver.unobserve(root);
                }
                if (panel) {
                    resizeObserver.unobserve(panel);
                }
                if (content) {
                    resizeObserver.unobserve(content);
                }
                resizeObserver.disconnect();
                resizeObserver = null;
            }

            if (resizeHandler) {
                window.removeEventListener("resize", resizeHandler);
                resizeHandler = null;
            }

            panel = null;
            content = null;
            root = null;
            dotNetRef = null;
        }
    };
})();
