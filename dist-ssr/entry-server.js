import { jsx, jsxs, Fragment } from "react/jsx-runtime";
import { renderToString } from "react-dom/server";
import * as React from "react";
import { useState, useEffect, lazy, Suspense, useRef, useMemo, useCallback } from "react";
import * as ToastPrimitives from "@radix-ui/react-toast";
import { cva } from "class-variance-authority";
import { X, Github, Youtube, Linkedin, Menu, Mail, Heart, ArrowDown, MapPin, Calendar, Code2, Cpu, Rocket, Bot, ChevronLeft, ChevronRight, Volume2, VolumeX, Layers, Play, ArrowRight, Sparkles, Users, Zap, Globe, Trophy, Award, School, Medal, Star, Briefcase, FileText, ExternalLink, GraduationCap, Image } from "lucide-react";
import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";
import { useTheme } from "next-themes";
import { Toaster as Toaster$2 } from "sonner";
import * as TooltipPrimitive from "@radix-ui/react-tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { useLocation, Routes, Route } from "react-router-dom";
import { StaticRouter } from "react-router-dom/server.mjs";
import { motion, AnimatePresence, useInView, useMotionValue, useSpring } from "framer-motion";
import { Slot } from "@radix-ui/react-slot";
const TOAST_LIMIT = 1;
const TOAST_REMOVE_DELAY = 1e6;
let count = 0;
function genId() {
  count = (count + 1) % Number.MAX_SAFE_INTEGER;
  return count.toString();
}
const toastTimeouts = /* @__PURE__ */ new Map();
const addToRemoveQueue = (toastId) => {
  if (toastTimeouts.has(toastId)) {
    return;
  }
  const timeout = setTimeout(() => {
    toastTimeouts.delete(toastId);
    dispatch({
      type: "REMOVE_TOAST",
      toastId
    });
  }, TOAST_REMOVE_DELAY);
  toastTimeouts.set(toastId, timeout);
};
const reducer = (state, action) => {
  switch (action.type) {
    case "ADD_TOAST":
      return {
        ...state,
        toasts: [action.toast, ...state.toasts].slice(0, TOAST_LIMIT)
      };
    case "UPDATE_TOAST":
      return {
        ...state,
        toasts: state.toasts.map((t) => t.id === action.toast.id ? { ...t, ...action.toast } : t)
      };
    case "DISMISS_TOAST": {
      const { toastId } = action;
      if (toastId) {
        addToRemoveQueue(toastId);
      } else {
        state.toasts.forEach((toast2) => {
          addToRemoveQueue(toast2.id);
        });
      }
      return {
        ...state,
        toasts: state.toasts.map(
          (t) => t.id === toastId || toastId === void 0 ? {
            ...t,
            open: false
          } : t
        )
      };
    }
    case "REMOVE_TOAST":
      if (action.toastId === void 0) {
        return {
          ...state,
          toasts: []
        };
      }
      return {
        ...state,
        toasts: state.toasts.filter((t) => t.id !== action.toastId)
      };
  }
};
const listeners = [];
let memoryState = { toasts: [] };
function dispatch(action) {
  memoryState = reducer(memoryState, action);
  listeners.forEach((listener) => {
    listener(memoryState);
  });
}
function toast({ ...props }) {
  const id = genId();
  const update = (props2) => dispatch({
    type: "UPDATE_TOAST",
    toast: { ...props2, id }
  });
  const dismiss = () => dispatch({ type: "DISMISS_TOAST", toastId: id });
  dispatch({
    type: "ADD_TOAST",
    toast: {
      ...props,
      id,
      open: true,
      onOpenChange: (open) => {
        if (!open) dismiss();
      }
    }
  });
  return {
    id,
    dismiss,
    update
  };
}
function useToast() {
  const [state, setState] = React.useState(memoryState);
  React.useEffect(() => {
    listeners.push(setState);
    return () => {
      const index = listeners.indexOf(setState);
      if (index > -1) {
        listeners.splice(index, 1);
      }
    };
  }, [state]);
  return {
    ...state,
    toast,
    dismiss: (toastId) => dispatch({ type: "DISMISS_TOAST", toastId })
  };
}
function cn(...inputs) {
  return twMerge(clsx(inputs));
}
const ToastProvider = ToastPrimitives.Provider;
const ToastViewport = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  ToastPrimitives.Viewport,
  {
    ref,
    className: cn(
      "fixed top-0 z-[100] flex max-h-screen w-full flex-col-reverse p-4 sm:bottom-0 sm:right-0 sm:top-auto sm:flex-col md:max-w-[420px]",
      className
    ),
    ...props
  }
));
ToastViewport.displayName = ToastPrimitives.Viewport.displayName;
const toastVariants = cva(
  "group pointer-events-auto relative flex w-full items-center justify-between space-x-4 overflow-hidden rounded-md border p-6 pr-8 shadow-lg transition-all data-[swipe=cancel]:translate-x-0 data-[swipe=end]:translate-x-[var(--radix-toast-swipe-end-x)] data-[swipe=move]:translate-x-[var(--radix-toast-swipe-move-x)] data-[swipe=move]:transition-none data-[state=open]:animate-in data-[state=closed]:animate-out data-[swipe=end]:animate-out data-[state=closed]:fade-out-80 data-[state=closed]:slide-out-to-right-full data-[state=open]:slide-in-from-top-full data-[state=open]:sm:slide-in-from-bottom-full",
  {
    variants: {
      variant: {
        default: "border bg-background text-foreground",
        destructive: "destructive group border-destructive bg-destructive text-destructive-foreground"
      }
    },
    defaultVariants: {
      variant: "default"
    }
  }
);
const Toast = React.forwardRef(({ className, variant, ...props }, ref) => {
  return /* @__PURE__ */ jsx(ToastPrimitives.Root, { ref, className: cn(toastVariants({ variant }), className), ...props });
});
Toast.displayName = ToastPrimitives.Root.displayName;
const ToastAction = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  ToastPrimitives.Action,
  {
    ref,
    className: cn(
      "inline-flex h-8 shrink-0 items-center justify-center rounded-md border bg-transparent px-3 text-sm font-medium ring-offset-background transition-colors group-[.destructive]:border-muted/40 hover:bg-secondary group-[.destructive]:hover:border-destructive/30 group-[.destructive]:hover:bg-destructive group-[.destructive]:hover:text-destructive-foreground focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2 group-[.destructive]:focus:ring-destructive disabled:pointer-events-none disabled:opacity-50",
      className
    ),
    ...props
  }
));
ToastAction.displayName = ToastPrimitives.Action.displayName;
const ToastClose = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(
  ToastPrimitives.Close,
  {
    ref,
    className: cn(
      "absolute right-2 top-2 rounded-md p-1 text-foreground/50 opacity-0 transition-opacity group-hover:opacity-100 group-[.destructive]:text-red-300 hover:text-foreground group-[.destructive]:hover:text-red-50 focus:opacity-100 focus:outline-none focus:ring-2 group-[.destructive]:focus:ring-red-400 group-[.destructive]:focus:ring-offset-red-600",
      className
    ),
    "toast-close": "",
    ...props,
    children: /* @__PURE__ */ jsx(X, { className: "h-4 w-4" })
  }
));
ToastClose.displayName = ToastPrimitives.Close.displayName;
const ToastTitle = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(ToastPrimitives.Title, { ref, className: cn("text-sm font-semibold", className), ...props }));
ToastTitle.displayName = ToastPrimitives.Title.displayName;
const ToastDescription = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx(ToastPrimitives.Description, { ref, className: cn("text-sm opacity-90", className), ...props }));
ToastDescription.displayName = ToastPrimitives.Description.displayName;
function Toaster$1() {
  const { toasts } = useToast();
  return /* @__PURE__ */ jsxs(ToastProvider, { children: [
    toasts.map(function({ id, title, description, action, ...props }) {
      return /* @__PURE__ */ jsxs(Toast, { ...props, children: [
        /* @__PURE__ */ jsxs("div", { className: "grid gap-1", children: [
          title && /* @__PURE__ */ jsx(ToastTitle, { children: title }),
          description && /* @__PURE__ */ jsx(ToastDescription, { children: description })
        ] }),
        action,
        /* @__PURE__ */ jsx(ToastClose, {})
      ] }, id);
    }),
    /* @__PURE__ */ jsx(ToastViewport, {})
  ] });
}
const Toaster = ({ ...props }) => {
  const { theme = "system" } = useTheme();
  return /* @__PURE__ */ jsx(
    Toaster$2,
    {
      theme,
      className: "toaster group",
      toastOptions: {
        classNames: {
          toast: "group toast group-[.toaster]:bg-background group-[.toaster]:text-foreground group-[.toaster]:border-border group-[.toaster]:shadow-lg",
          description: "group-[.toast]:text-muted-foreground",
          actionButton: "group-[.toast]:bg-primary group-[.toast]:text-primary-foreground",
          cancelButton: "group-[.toast]:bg-muted group-[.toast]:text-muted-foreground"
        }
      },
      ...props
    }
  );
};
const TooltipProvider = TooltipPrimitive.Provider;
const TooltipContent = React.forwardRef(({ className, sideOffset = 4, ...props }, ref) => /* @__PURE__ */ jsx(
  TooltipPrimitive.Content,
  {
    ref,
    sideOffset,
    className: cn(
      "z-50 overflow-hidden rounded-md border bg-popover px-3 py-1.5 text-sm text-popover-foreground shadow-md animate-in fade-in-0 zoom-in-95 data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=closed]:zoom-out-95 data-[side=bottom]:slide-in-from-top-2 data-[side=left]:slide-in-from-right-2 data-[side=right]:slide-in-from-left-2 data-[side=top]:slide-in-from-bottom-2",
      className
    ),
    ...props
  }
));
TooltipContent.displayName = TooltipPrimitive.Content.displayName;
const navLinks = [
  { name: "About", href: "#about" },
  { name: "Startups", href: "#startups" },
  { name: "Projects", href: "#projects" },
  { name: "Robots", href: "#robots" },
  { name: "Achievements", href: "#achievements" },
  { name: "Contact", href: "#contact" }
];
function Header() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);
  return /* @__PURE__ */ jsxs(Fragment, { children: [
    /* @__PURE__ */ jsx(
      motion.header,
      {
        initial: { y: -100 },
        animate: { y: 0 },
        transition: { duration: 0.5 },
        className: `fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${isScrolled ? "bg-background/80 backdrop-blur-xl border-b border-border/50" : "bg-transparent"}`,
        children: /* @__PURE__ */ jsx("div", { className: "container mx-auto px-4 md:px-6", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center justify-between h-16 md:h-20", children: [
          /* @__PURE__ */ jsx(
            motion.a,
            {
              href: "#",
              className: "font-mono text-xl md:text-2xl font-bold text-primary neon-text",
              whileHover: { scale: 1.05 },
              whileTap: { scale: 0.95 },
              children: "BENi"
            }
          ),
          /* @__PURE__ */ jsx("nav", { className: "hidden md:flex items-center gap-8", children: navLinks.map((link) => /* @__PURE__ */ jsx(
            "a",
            {
              href: link.href,
              className: "text-sm font-medium text-muted-foreground hover:text-foreground hover-underline transition-colors",
              children: link.name
            },
            link.name
          )) }),
          /* @__PURE__ */ jsx("div", { className: "hidden md:flex items-center gap-4", children: /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2", children: [
            /* @__PURE__ */ jsx(
              "a",
              {
                href: "https://github.com/BENi-Aditya",
                target: "_blank",
                rel: "noopener noreferrer",
                className: "p-2 text-muted-foreground hover:text-primary transition-colors",
                children: /* @__PURE__ */ jsx(Github, { className: "w-5 h-5" })
              }
            ),
            /* @__PURE__ */ jsx(
              "a",
              {
                href: "https://www.youtube.com/@BENiTech-o8o/videos",
                target: "_blank",
                rel: "noopener noreferrer",
                className: "p-2 text-muted-foreground hover:text-primary transition-colors",
                children: /* @__PURE__ */ jsx(Youtube, { className: "w-5 h-5" })
              }
            ),
            /* @__PURE__ */ jsx(
              "a",
              {
                href: "https://www.linkedin.com/in/aditya-tripathi-55371533b/",
                target: "_blank",
                rel: "noopener noreferrer",
                className: "p-2 text-muted-foreground hover:text-primary transition-colors",
                children: /* @__PURE__ */ jsx(Linkedin, { className: "w-5 h-5" })
              }
            )
          ] }) }),
          /* @__PURE__ */ jsx(
            "button",
            {
              onClick: () => setIsMobileMenuOpen(!isMobileMenuOpen),
              className: "md:hidden p-2 text-foreground",
              children: isMobileMenuOpen ? /* @__PURE__ */ jsx(X, { className: "w-6 h-6" }) : /* @__PURE__ */ jsx(Menu, { className: "w-6 h-6" })
            }
          )
        ] }) })
      }
    ),
    /* @__PURE__ */ jsx(AnimatePresence, { children: isMobileMenuOpen && /* @__PURE__ */ jsx(
      motion.div,
      {
        initial: { opacity: 0, y: -20 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -20 },
        transition: { duration: 0.2 },
        className: "fixed inset-x-0 top-16 z-40 md:hidden bg-background/95 backdrop-blur-xl border-b border-border",
        children: /* @__PURE__ */ jsxs("nav", { className: "container mx-auto px-4 py-6 flex flex-col gap-4", children: [
          navLinks.map((link) => /* @__PURE__ */ jsx(
            "a",
            {
              href: link.href,
              onClick: () => setIsMobileMenuOpen(false),
              className: "text-lg font-medium text-muted-foreground hover:text-foreground transition-colors py-2",
              children: link.name
            },
            link.name
          )),
          /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4 pt-4 border-t border-border", children: [
            /* @__PURE__ */ jsx(
              "a",
              {
                href: "https://github.com/BENi-Aditya",
                target: "_blank",
                rel: "noopener noreferrer",
                className: "p-2 text-muted-foreground hover:text-primary transition-colors",
                children: /* @__PURE__ */ jsx(Github, { className: "w-5 h-5" })
              }
            ),
            /* @__PURE__ */ jsx(
              "a",
              {
                href: "https://www.youtube.com/@BENiTech-o8o/videos",
                target: "_blank",
                rel: "noopener noreferrer",
                className: "p-2 text-muted-foreground hover:text-primary transition-colors",
                children: /* @__PURE__ */ jsx(Youtube, { className: "w-5 h-5" })
              }
            ),
            /* @__PURE__ */ jsx(
              "a",
              {
                href: "https://www.linkedin.com/in/aditya-tripathi-55371533b/",
                target: "_blank",
                rel: "noopener noreferrer",
                className: "p-2 text-muted-foreground hover:text-primary transition-colors",
                children: /* @__PURE__ */ jsx(Linkedin, { className: "w-5 h-5" })
              }
            ),
            /* @__PURE__ */ jsx(
              "a",
              {
                href: "mailto:contact@example.com",
                className: "p-2 text-muted-foreground hover:text-primary transition-colors",
                children: /* @__PURE__ */ jsx(Mail, { className: "w-5 h-5" })
              }
            )
          ] })
        ] })
      }
    ) })
  ] });
}
function Footer() {
  const currentYear = (/* @__PURE__ */ new Date()).getFullYear();
  return /* @__PURE__ */ jsxs("footer", { className: "py-12 border-t border-border/50 relative", children: [
    /* @__PURE__ */ jsx("div", { className: "absolute inset-0 grid-bg-dots opacity-10" }),
    /* @__PURE__ */ jsxs("div", { className: "container mx-auto px-4 md:px-6 relative", children: [
      /* @__PURE__ */ jsxs("div", { className: "flex flex-col md:flex-row items-center justify-between gap-6", children: [
        /* @__PURE__ */ jsxs("div", { className: "flex flex-col items-center md:items-start gap-2", children: [
          /* @__PURE__ */ jsx("span", { className: "font-mono text-xl font-bold text-primary neon-text", children: "BENi" }),
          /* @__PURE__ */ jsxs("p", { className: "text-sm text-muted-foreground", children: [
            "© ",
            currentYear,
            " Aditya Tripathi. Built with",
            " ",
            /* @__PURE__ */ jsx(Heart, { className: "w-3 h-3 inline text-destructive" }),
            " and lots of coffee."
          ] })
        ] }),
        /* @__PURE__ */ jsxs("nav", { className: "flex items-center gap-6", children: [
          /* @__PURE__ */ jsx("a", { href: "#about", className: "text-sm text-muted-foreground hover:text-foreground transition-colors", children: "About" }),
          /* @__PURE__ */ jsx("a", { href: "#projects", className: "text-sm text-muted-foreground hover:text-foreground transition-colors", children: "Projects" }),
          /* @__PURE__ */ jsx("a", { href: "#startups", className: "text-sm text-muted-foreground hover:text-foreground transition-colors", children: "Startups" }),
          /* @__PURE__ */ jsx("a", { href: "#contact", className: "text-sm text-muted-foreground hover:text-foreground transition-colors", children: "Contact" })
        ] }),
        /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-4", children: [
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "https://github.com/BENi-Aditya",
              target: "_blank",
              rel: "noopener noreferrer",
              className: "p-2 text-muted-foreground hover:text-primary transition-colors",
              children: /* @__PURE__ */ jsx(Github, { className: "w-5 h-5" })
            }
          ),
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "https://www.youtube.com/@BENiTech-o8o/videos",
              target: "_blank",
              rel: "noopener noreferrer",
              className: "p-2 text-muted-foreground hover:text-primary transition-colors",
              children: /* @__PURE__ */ jsx(Youtube, { className: "w-5 h-5" })
            }
          ),
          /* @__PURE__ */ jsx(
            "a",
            {
              href: "mailto:contact@example.com",
              className: "p-2 text-muted-foreground hover:text-primary transition-colors",
              children: /* @__PURE__ */ jsx(Mail, { className: "w-5 h-5" })
            }
          )
        ] })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "mt-8 text-center", children: /* @__PURE__ */ jsxs("code", { className: "text-xs text-muted-foreground/50 font-mono", children: [
        "</",
        /* @__PURE__ */ jsx("span", { className: "text-primary/50", children: "BENi" }),
        ">"
      ] }) })
    ] })
  ] });
}
const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium ring-offset-background transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90 shadow-lg shadow-primary/20",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-input bg-background hover:bg-accent hover:text-accent-foreground",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
        // Hero button with glow effect
        hero: "bg-primary text-primary-foreground font-semibold shadow-lg shadow-primary/30 hover:shadow-xl hover:shadow-primary/40 hover:-translate-y-0.5",
        // Outline glow variant
        "hero-outline": "border-2 border-primary text-primary bg-transparent hover:bg-primary/10 shadow-lg shadow-primary/10 hover:shadow-primary/20",
        // Glass variant
        glass: "bg-card/50 backdrop-blur-sm border border-border/50 text-foreground hover:bg-card/70 hover:border-primary/30",
        // Gradient variant
        gradient: "bg-gradient-to-r from-primary to-secondary text-primary-foreground font-semibold shadow-lg hover:shadow-xl hover:-translate-y-0.5"
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-12 rounded-lg px-8 text-base",
        xl: "h-14 rounded-xl px-10 text-lg",
        icon: "h-10 w-10"
      }
    },
    defaultVariants: {
      variant: "default",
      size: "default"
    }
  }
);
const Button = React.forwardRef(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return /* @__PURE__ */ jsx(Comp, { className: cn(buttonVariants({ variant, size, className })), ref, ...props });
  }
);
Button.displayName = "Button";
const Card = React.forwardRef(({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("rounded-lg border bg-card text-card-foreground shadow-sm", className), ...props }));
Card.displayName = "Card";
const CardHeader = React.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("flex flex-col space-y-1.5 p-6", className), ...props })
);
CardHeader.displayName = "CardHeader";
const CardTitle = React.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx("h3", { ref, className: cn("text-2xl font-semibold leading-none tracking-tight", className), ...props })
);
CardTitle.displayName = "CardTitle";
const CardDescription = React.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx("p", { ref, className: cn("text-sm text-muted-foreground", className), ...props })
);
CardDescription.displayName = "CardDescription";
const CardContent = React.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("p-6 pt-0", className), ...props })
);
CardContent.displayName = "CardContent";
const CardFooter = React.forwardRef(
  ({ className, ...props }, ref) => /* @__PURE__ */ jsx("div", { ref, className: cn("flex items-center p-6 pt-0", className), ...props })
);
CardFooter.displayName = "CardFooter";
const Spotlight = ({ className, fill }) => {
  return /* @__PURE__ */ jsxs(
    "svg",
    {
      className: cn(
        "animate-spotlight pointer-events-none absolute z-[1]  h-[169%] w-[138%] lg:w-[84%] opacity-0",
        className
      ),
      xmlns: "http://www.w3.org/2000/svg",
      viewBox: "0 0 3787 2842",
      fill: "none",
      children: [
        /* @__PURE__ */ jsx("g", { filter: "url(#filter)", children: /* @__PURE__ */ jsx(
          "ellipse",
          {
            cx: "1924.71",
            cy: "273.501",
            rx: "1924.71",
            ry: "273.501",
            transform: "matrix(-0.822377 -0.568943 -0.568943 0.822377 3631.88 2291.09)",
            fill: fill || "white",
            fillOpacity: "0.21"
          }
        ) }),
        /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs(
          "filter",
          {
            id: "filter",
            x: "0.860352",
            y: "0.838989",
            width: "3785.16",
            height: "2840.26",
            filterUnits: "userSpaceOnUse",
            colorInterpolationFilters: "sRGB",
            children: [
              /* @__PURE__ */ jsx("feFlood", { floodOpacity: "0", result: "BackgroundImageFix" }),
              /* @__PURE__ */ jsx(
                "feBlend",
                {
                  mode: "normal",
                  in: "SourceGraphic",
                  in2: "BackgroundImageFix",
                  result: "shape"
                }
              ),
              /* @__PURE__ */ jsx(
                "feGaussianBlur",
                {
                  stdDeviation: "151",
                  result: "effect1_foregroundBlur_1065_8"
                }
              )
            ]
          }
        ) })
      ]
    }
  );
};
const Spline = lazy(() => import("@splinetool/react-spline"));
function SplineScene({ scene, className }) {
  return /* @__PURE__ */ jsx(
    Suspense,
    {
      fallback: /* @__PURE__ */ jsx("div", { className: "w-full h-full flex items-center justify-center", children: /* @__PURE__ */ jsx("span", { className: "loader" }) }),
      children: /* @__PURE__ */ jsx(Spline, { scene, className })
    }
  );
}
function Hero() {
  return /* @__PURE__ */ jsxs("section", { className: "relative min-h-screen flex items-center justify-center overflow-hidden", children: [
    /* @__PURE__ */ jsx("div", { className: "absolute inset-0 bg-gradient-to-b from-background/60 via-background/40 to-background/80" }),
    /* @__PURE__ */ jsx(
      motion.div,
      {
        className: "absolute top-1/3 left-1/4 w-[500px] h-[500px] rounded-full blur-[150px]",
        style: { background: "hsl(var(--primary) / 0.15)" },
        animate: {
          scale: [1, 1.2, 1],
          opacity: [0.3, 0.5, 0.3]
        },
        transition: { duration: 8, repeat: Infinity, ease: "easeInOut" }
      }
    ),
    /* @__PURE__ */ jsx(
      motion.div,
      {
        className: "absolute bottom-1/4 right-1/4 w-[400px] h-[400px] rounded-full blur-[120px]",
        style: { background: "hsl(var(--secondary) / 0.12)" },
        animate: {
          scale: [1.2, 1, 1.2],
          opacity: [0.4, 0.2, 0.4]
        },
        transition: { duration: 10, repeat: Infinity, ease: "easeInOut" }
      }
    ),
    /* @__PURE__ */ jsx("div", { className: "container relative z-10 mx-auto px-4 md:px-6 pt-20", children: /* @__PURE__ */ jsxs("div", { className: "grid grid-cols-1 lg:grid-cols-2 gap-10 lg:gap-12 items-center", children: [
      /* @__PURE__ */ jsxs("div", { className: "max-w-4xl mx-auto text-center lg:text-left", children: [
        /* @__PURE__ */ jsxs(
          motion.div,
          {
            initial: { opacity: 0, y: 20 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.5 },
            className: "inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card/50 backdrop-blur-sm border border-primary/20 mb-8",
            children: [
              /* @__PURE__ */ jsx(
                motion.span,
                {
                  className: "w-2 h-2 rounded-full bg-primary",
                  animate: { scale: [1, 1.5, 1], opacity: [1, 0.5, 1] },
                  transition: { duration: 2, repeat: Infinity }
                }
              ),
              /* @__PURE__ */ jsxs("code", { className: "text-sm font-mono text-muted-foreground", children: [
                "building",
                /* @__PURE__ */ jsx("span", { className: "text-primary", children: "(" }),
                '"the future"',
                /* @__PURE__ */ jsx("span", { className: "text-primary", children: ")" })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxs(
          motion.h1,
          {
            initial: { opacity: 0, y: 20 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.5, delay: 0.1 },
            className: "text-4xl md:text-6xl lg:text-7xl font-bold mb-6",
            children: [
              /* @__PURE__ */ jsx("span", { className: "text-foreground", children: "Aditya " }),
              /* @__PURE__ */ jsx("span", { className: "gradient-text neon-text", children: '"BENi"' }),
              /* @__PURE__ */ jsx("span", { className: "text-foreground", children: " Tripathi" })
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          motion.p,
          {
            initial: { opacity: 0, y: 20 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.5, delay: 0.2 },
            className: "text-xl md:text-2xl text-muted-foreground mb-4 font-mono",
            children: "maker · builder · pilot of autonomous solutions"
          }
        ),
        /* @__PURE__ */ jsx(
          motion.p,
          {
            initial: { opacity: 0, y: 20 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.5, delay: 0.3 },
            className: "text-lg text-muted-foreground/80 max-w-2xl mx-auto mb-10",
            children: "Engineer specializing in AI, embedded systems, and product design. Winner of international hackathons and builder of autonomous reforestation drones."
          }
        ),
        /* @__PURE__ */ jsxs(
          motion.div,
          {
            initial: { opacity: 0, y: 20 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.5, delay: 0.4 },
            className: "flex flex-col sm:flex-row items-center justify-center gap-4",
            children: [
              /* @__PURE__ */ jsx(Button, { variant: "glass", size: "lg", asChild: true, children: /* @__PURE__ */ jsxs("a", { href: "https://github.com/BENi-Aditya", target: "_blank", rel: "noopener noreferrer", children: [
                /* @__PURE__ */ jsx(Github, { className: "w-4 h-4 mr-2" }),
                "GitHub"
              ] }) }),
              /* @__PURE__ */ jsx(Button, { variant: "glass", size: "lg", asChild: true, children: /* @__PURE__ */ jsxs("a", { href: "https://www.youtube.com/@BENiTech-o8o/videos", target: "_blank", rel: "noopener noreferrer", children: [
                /* @__PURE__ */ jsx(Youtube, { className: "w-4 h-4 mr-2" }),
                "YouTube"
              ] }) }),
              /* @__PURE__ */ jsx(Button, { variant: "glass", size: "lg", asChild: true, children: /* @__PURE__ */ jsxs(
                "a",
                {
                  href: "https://www.linkedin.com/in/aditya-tripathi-55371533b/",
                  target: "_blank",
                  rel: "noopener noreferrer",
                  children: [
                    /* @__PURE__ */ jsx(Linkedin, { className: "w-4 h-4 mr-2" }),
                    "LinkedIn"
                  ]
                }
              ) })
            ]
          }
        ),
        /* @__PURE__ */ jsx(
          motion.div,
          {
            initial: { opacity: 0, y: 20 },
            animate: { opacity: 1, y: 0 },
            transition: { duration: 0.5, delay: 0.5 },
            className: "flex flex-wrap items-stretch justify-center gap-6 mt-12 sm:mt-16 max-w-3xl mx-auto",
            children: [
              { value: "10+", label: "Projects" },
              { value: "20+", label: "Awards" },
              { value: "2", label: "Live Pre-Seed Projects" }
            ].map((stat, i) => /* @__PURE__ */ jsxs(
              motion.div,
              {
                className: "glass-card p-4 w-full sm:w-[220px]",
                whileHover: { scale: 1.05, y: -5 },
                transition: { type: "spring", stiffness: 300 },
                children: [
                  /* @__PURE__ */ jsx("div", { className: "text-2xl md:text-3xl font-bold font-mono text-primary", children: stat.value }),
                  /* @__PURE__ */ jsx("div", { className: "text-sm text-muted-foreground", children: stat.label })
                ]
              },
              i
            ))
          }
        )
      ] }),
      /* @__PURE__ */ jsx(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.5, delay: 0.25 },
          className: "w-full",
          children: /* @__PURE__ */ jsxs(Card, { className: "w-full h-[420px] md:h-[520px] bg-black/[0.96] relative overflow-hidden border-primary/20", children: [
            /* @__PURE__ */ jsx(
              Spotlight,
              {
                className: "-top-40 left-0 md:left-40 md:-top-24",
                fill: "hsl(var(--primary))"
              }
            ),
            /* @__PURE__ */ jsx("div", { className: "absolute inset-0 z-[2] pointer-events-none bg-gradient-to-br from-primary/10 via-transparent to-transparent" }),
            /* @__PURE__ */ jsx("div", { className: "relative z-[3] w-full h-full", children: /* @__PURE__ */ jsx(
              SplineScene,
              {
                scene: "https://prod.spline.design/kZDDjO5HuC9GJUM2/scene.splinecode",
                className: "w-full h-full"
              }
            ) })
          ] })
        }
      )
    ] }) }),
    /* @__PURE__ */ jsx(
      motion.div,
      {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        transition: { duration: 0.5, delay: 1 },
        className: "absolute bottom-8 left-1/2 -translate-x-1/2",
        children: /* @__PURE__ */ jsxs(
          motion.div,
          {
            animate: { y: [0, 10, 0] },
            transition: { duration: 1.5, repeat: Infinity },
            className: "flex flex-col items-center gap-2 text-muted-foreground",
            children: [
              /* @__PURE__ */ jsx("span", { className: "text-xs font-mono", children: "scroll" }),
              /* @__PURE__ */ jsx(ArrowDown, { className: "w-4 h-4" })
            ]
          }
        )
      }
    )
  ] });
}
const skills = [
  { icon: Code2, name: "Full-Stack Development", items: ["React", "Node.js", "Python", "TypeScript"] },
  { icon: Cpu, name: "AI & Machine Learning", items: ["TensorFlow", "OpenCV", "LLMs", "Computer Vision"] },
  { icon: Rocket, name: "Embedded & Robotics", items: ["Arduino", "Raspberry Pi", "ROS", "PX4"] }
];
function About() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  return /* @__PURE__ */ jsxs("section", { id: "about", className: "py-20 md:py-24 relative", ref, children: [
    /* @__PURE__ */ jsx("div", { className: "absolute inset-0 grid-bg-dots opacity-20" }),
    /* @__PURE__ */ jsx("div", { className: "container mx-auto px-4 md:px-6 relative", children: /* @__PURE__ */ jsxs("div", { className: "grid lg:grid-cols-2 gap-10 md:gap-12 items-center", children: [
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, x: -50 },
          animate: isInView ? { opacity: 1, x: 0 } : {},
          transition: { duration: 0.6 },
          children: [
            /* @__PURE__ */ jsxs("div", { className: "mb-6", children: [
              /* @__PURE__ */ jsx("span", { className: "badge-glow mb-4 inline-block", children: "About Me" }),
              /* @__PURE__ */ jsxs("h2", { className: "section-heading", children: [
                "Building systems that ",
                /* @__PURE__ */ jsx("span", { className: "gradient-text", children: "matter" })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "space-y-4 text-muted-foreground mb-8", children: [
              /* @__PURE__ */ jsx("p", { className: "text-lg", children: "I’m a technologist and maker from India, interested in how engineering can move from ideas to real, usable impact. I enjoy working at the intersection of software, hardware, and design where a concept turns into something people can actually use." }),
              /* @__PURE__ */ jsx("p", { children: "I’ve worked on projects ranging from autonomous drones for reforestation to AI models for early lung disease detection. Across these, my focus stays the same: understand the problem deeply, design carefully, and build solutions that are practical, scalable, and responsible." }),
              /* @__PURE__ */ jsxs("p", { children: [
                "Right now, I’m building ",
                /* @__PURE__ */ jsx("span", { className: "text-primary", children: "VibeCode" }),
                ", an AI-first cloud IDE, and continuing to develop and lead technical projects through hackathons, competitions, and independent research."
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap gap-4 mb-8", children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [
                /* @__PURE__ */ jsx(MapPin, { className: "w-4 h-4 text-primary" }),
                /* @__PURE__ */ jsx("span", { children: "India" })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 text-sm text-muted-foreground", children: [
                /* @__PURE__ */ jsx(Calendar, { className: "w-4 h-4 text-primary" }),
                /* @__PURE__ */ jsx("span", { children: "High school class of 26" })
              ] })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, x: 50 },
          animate: isInView ? { opacity: 1, x: 0 } : {},
          transition: { duration: 0.6, delay: 0.2 },
          className: "space-y-6",
          children: [
            skills.map((skill, index) => /* @__PURE__ */ jsx(
              motion.div,
              {
                initial: { opacity: 0, y: 20 },
                animate: isInView ? { opacity: 1, y: 0 } : {},
                transition: { duration: 0.4, delay: 0.3 + index * 0.1 },
                className: "glass-card p-6",
                children: /* @__PURE__ */ jsxs("div", { className: "flex items-start gap-4", children: [
                  /* @__PURE__ */ jsx("div", { className: "p-3 rounded-lg bg-primary/10 border border-primary/20", children: /* @__PURE__ */ jsx(skill.icon, { className: "w-6 h-6 text-primary" }) }),
                  /* @__PURE__ */ jsxs("div", { className: "flex-1", children: [
                    /* @__PURE__ */ jsx("h3", { className: "font-mono font-semibold text-lg mb-2", children: skill.name }),
                    /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2", children: skill.items.map((item) => /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: "px-3 py-1 text-xs font-mono rounded-full bg-muted text-muted-foreground",
                        children: item
                      },
                      item
                    )) })
                  ] })
                ] })
              },
              skill.name
            )),
            /* @__PURE__ */ jsxs(
              motion.div,
              {
                initial: { opacity: 0, y: 20 },
                animate: isInView ? { opacity: 1, y: 0 } : {},
                transition: { duration: 0.4, delay: 0.6 },
                className: "glass-card p-4 font-mono text-sm",
                children: [
                  /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-2 mb-3", children: [
                    /* @__PURE__ */ jsx("div", { className: "w-3 h-3 rounded-full bg-destructive/60" }),
                    /* @__PURE__ */ jsx("div", { className: "w-3 h-3 rounded-full bg-yellow-500/60" }),
                    /* @__PURE__ */ jsx("div", { className: "w-3 h-3 rounded-full bg-green-500/60" })
                  ] }),
                  /* @__PURE__ */ jsxs("code", { className: "text-muted-foreground", children: [
                    /* @__PURE__ */ jsx("span", { className: "text-secondary", children: "const" }),
                    " ",
                    /* @__PURE__ */ jsx("span", { className: "text-primary", children: "mission" }),
                    " = ",
                    "{",
                    /* @__PURE__ */ jsx("br", {}),
                    /* @__PURE__ */ jsx("span", { className: "ml-4", children: "goal: " }),
                    /* @__PURE__ */ jsx("span", { className: "text-green-400", children: '"build impactful tech"' }),
                    ",",
                    /* @__PURE__ */ jsx("br", {}),
                    /* @__PURE__ */ jsx("span", { className: "ml-4", children: "approach: " }),
                    /* @__PURE__ */ jsx("span", { className: "text-green-400", children: '"ship fast, iterate faster"' }),
                    ",",
                    /* @__PURE__ */ jsx("br", {}),
                    /* @__PURE__ */ jsx("span", { className: "ml-4", children: "status: " }),
                    /* @__PURE__ */ jsx("span", { className: "text-primary", children: '"always learning"' }),
                    /* @__PURE__ */ jsx("br", {}),
                    "}",
                    ";"
                  ] })
                ]
              }
            )
          ]
        }
      )
    ] }) })
  ] });
}
function Robots() {
  const ref = useRef(null);
  const isInView = useInView(ref, { margin: "-120px" });
  const [hasEntered, setHasEntered] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const robotVideos = useMemo(() => Array.from({ length: 12 }, (_, i) => `${i + 1}.mp4`), []);
  const activeSrc = useMemo(() => {
    if (!hasEntered) return "";
    return `/media/Robots/${robotVideos[activeIndex]}`;
  }, [activeIndex, hasEntered, robotVideos]);
  const videoRef = useRef(null);
  const setVideoRef = useCallback((node) => {
    videoRef.current = node;
  }, []);
  const next = useCallback(() => {
    setDirection(1);
    setActiveIndex((prev2) => (prev2 + 1) % robotVideos.length);
  }, [robotVideos.length]);
  const prev = useCallback(() => {
    setDirection(-1);
    setActiveIndex((prev2) => (prev2 - 1 + robotVideos.length) % robotVideos.length);
  }, [robotVideos.length]);
  useEffect(() => {
    if (isInView) setHasEntered(true);
  }, [isInView]);
  useEffect(() => {
    if (!hasEntered) return;
    const nextIndex = (activeIndex + 1) % robotVideos.length;
    const src = `/media/Robots/${robotVideos[nextIndex]}`;
    const preloader = document.createElement("video");
    preloader.preload = "metadata";
    preloader.muted = true;
    preloader.src = src;
    preloader.load();
  }, [activeIndex, hasEntered, robotVideos]);
  useEffect(() => {
    const v = videoRef.current;
    if (!v) return;
    v.muted = !soundEnabled;
    v.volume = soundEnabled ? 1 : 0;
    if (!hasEntered || !isInView) {
      v.pause();
      return;
    }
    v.currentTime = 0;
    const p = v.play();
    if (p) p.catch(() => {
    });
  }, [activeIndex, hasEntered, isInView, soundEnabled]);
  const slideVariants = {
    enter: (dir) => ({
      x: dir > 0 ? 40 : -40,
      opacity: 0,
      scale: 0.985
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1
    },
    exit: (dir) => ({
      x: dir < 0 ? 40 : -40,
      opacity: 0,
      scale: 0.985
    })
  };
  return /* @__PURE__ */ jsxs("section", { id: "robots", className: "py-20 md:py-24 relative overflow-hidden", ref, children: [
    /* @__PURE__ */ jsxs("div", { className: "absolute inset-0", children: [
      /* @__PURE__ */ jsx("div", { className: "absolute inset-0 grid-bg opacity-10" }),
      /* @__PURE__ */ jsx("div", { className: "absolute top-1/3 left-1/2 -translate-x-1/2 w-[900px] h-[900px] rounded-full bg-secondary/5 blur-[180px]" })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "container mx-auto px-4 md:px-6 relative", children: [
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          animate: hasEntered ? { opacity: 1, y: 0 } : {},
          transition: { duration: 0.5 },
          className: "text-center mb-14",
          children: [
            /* @__PURE__ */ jsxs(
              motion.div,
              {
                initial: { scale: 0 },
                animate: hasEntered ? { scale: 1 } : {},
                transition: { duration: 0.5, type: "spring" },
                className: "inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20 mb-6",
                children: [
                  /* @__PURE__ */ jsx(Bot, { className: "w-4 h-4 text-secondary" }),
                  /* @__PURE__ */ jsx("span", { className: "text-sm font-mono text-secondary", children: "Robots" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs("h2", { className: "section-heading text-4xl md:text-5xl", children: [
              "Tiny machines. ",
              /* @__PURE__ */ jsx("span", { className: "gradient-text neon-text", children: "Big personality." })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "section-subheading mx-auto mt-4", children: "A quick showreel of my personal favourite builds sketchy prototypes to surprisingly capable bots." })
          ]
        }
      ),
      /* @__PURE__ */ jsx("div", { className: "max-w-6xl mx-auto", children: /* @__PURE__ */ jsxs("div", { className: "glass-card overflow-hidden", children: [
        /* @__PURE__ */ jsxs("div", { className: "relative", children: [
          /* @__PURE__ */ jsx("div", { className: "aspect-video bg-muted/20", children: /* @__PURE__ */ jsx(AnimatePresence, { mode: "wait", custom: direction, children: /* @__PURE__ */ jsx(
            motion.div,
            {
              custom: direction,
              variants: slideVariants,
              initial: "enter",
              animate: "center",
              exit: "exit",
              transition: { duration: 0.35, ease: "easeOut" },
              className: "w-full h-full",
              children: hasEntered ? /* @__PURE__ */ jsx(
                "video",
                {
                  ref: setVideoRef,
                  className: "w-full h-full object-contain",
                  src: activeSrc,
                  autoPlay: true,
                  controls: false,
                  playsInline: true,
                  preload: isInView ? "auto" : "metadata",
                  muted: !soundEnabled,
                  onEnded: next
                }
              ) : /* @__PURE__ */ jsx("div", { className: "w-full h-full flex items-center justify-center", children: /* @__PURE__ */ jsx("div", { className: "text-center", children: /* @__PURE__ */ jsxs("div", { className: "inline-flex items-center gap-2 px-4 py-2 rounded-full bg-card/50 border border-border/50", children: [
                /* @__PURE__ */ jsx(Bot, { className: "w-4 h-4 text-secondary" }),
                /* @__PURE__ */ jsx("span", { className: "text-sm font-mono text-muted-foreground", children: "Scroll here to play" })
              ] }) }) })
            },
            activeIndex
          ) }) }),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: prev,
              "aria-label": "Previous robot video",
              className: "absolute left-3 md:left-4 top-1/2 -translate-y-1/2 z-20 p-2.5 md:p-3 rounded-full bg-card/80 border border-border/50 text-muted-foreground hover:text-foreground hover:border-secondary/50 transition-all",
              children: /* @__PURE__ */ jsx(ChevronLeft, { className: "w-6 h-6" })
            }
          ),
          /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: next,
              "aria-label": "Next robot video",
              className: "absolute right-3 md:right-4 top-1/2 -translate-y-1/2 z-20 p-2.5 md:p-3 rounded-full bg-card/80 border border-border/50 text-muted-foreground hover:text-foreground hover:border-secondary/50 transition-all",
              children: /* @__PURE__ */ jsx(ChevronRight, { className: "w-6 h-6" })
            }
          ),
          /* @__PURE__ */ jsxs("div", { className: "absolute left-4 top-4 flex items-center gap-2", children: [
            /* @__PURE__ */ jsxs("span", { className: "badge-secondary", children: [
              "Robot ",
              activeIndex + 1,
              "/",
              robotVideos.length
            ] }),
            /* @__PURE__ */ jsx("span", { className: "badge-glow", children: robotVideos[activeIndex] })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "absolute right-4 top-4 flex items-center gap-2", children: /* @__PURE__ */ jsxs(
            "button",
            {
              type: "button",
              onClick: () => setSoundEnabled((v) => !v),
              className: "inline-flex items-center gap-2 px-3 py-2 rounded-full bg-card/80 border border-border/50 text-muted-foreground hover:text-foreground hover:border-secondary/50 transition-all",
              "aria-label": soundEnabled ? "Disable audio" : "Enable audio",
              children: [
                soundEnabled ? /* @__PURE__ */ jsx(Volume2, { className: "w-4 h-4" }) : /* @__PURE__ */ jsx(VolumeX, { className: "w-4 h-4" }),
                /* @__PURE__ */ jsx("span", { className: "text-xs font-mono", children: soundEnabled ? "Audio on" : "Audio off" })
              ]
            }
          ) })
        ] }),
        /* @__PURE__ */ jsx("div", { className: "p-6 sm:p-8 md:p-10", children: /* @__PURE__ */ jsxs("div", { className: "flex flex-col md:flex-row items-start md:items-center justify-between gap-6", children: [
          /* @__PURE__ */ jsxs("div", { children: [
            /* @__PURE__ */ jsx("h3", { className: "font-mono font-bold text-2xl", children: "My Lovely Robot Builds" }),
            /* @__PURE__ */ jsx("p", { className: "text-muted-foreground mt-2 leading-relaxed", children: "Scroll to view the robot showcase." })
          ] }),
          /* @__PURE__ */ jsx("div", { className: "flex flex-wrap items-center gap-2", children: robotVideos.map((_, i) => /* @__PURE__ */ jsx(
            "button",
            {
              type: "button",
              onClick: () => {
                setDirection(i > activeIndex ? 1 : -1);
                setActiveIndex(i);
              },
              "aria-label": `Go to robot video ${i + 1}`,
              className: `relative overflow-hidden rounded-lg transition-all duration-300 ${activeIndex === i ? "w-16 h-2 bg-secondary" : "w-2 h-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"}`
            },
            i
          )) })
        ] }) })
      ] }) })
    ] })
  ] });
}
const projects = [
  {
    id: "hornbill",
    title: "Horn-Bill",
    tagline: "Autonomous seed-dispersing drone for reforestation",
    description: "A UAV system designed to plant seeds in hard-to-reach areas, featuring terrain mapping, payload mechanics, and autonomous flight control.",
    coCreators: [{ name: "Prajesh Nair", href: "https://www.linkedin.com/in/prajeshnair/" }],
    category: "Robotics",
    tags: ["Drone", "Embedded", "PX4", "Python"],
    video: "https://youtu.be/Dli05LBOTP0",
    github: "https://github.com/BENi-Aditya/hornbill",
    featured: true,
    image: "https://images.unsplash.com/photo-1473968512647-3e447244af8f?w=600&h=400&fit=crop",
    media: [
      "/media/hornbill/0.gif",
      "/media/hornbill/1.png",
      "/media/hornbill/2.png",
      "/media/hornbill/3.png",
      "/media/hornbill/4.png",
      "/media/hornbill/5.gif",
      "/media/hornbill/6.png",
      "/media/hornbill/7.png"
    ]
  },
  {
    id: "blindsight",
    title: "BlindSight",
    tagline: "Wearable navigation device for visually impaired",
    description: "A Raspberry Pi-powered wearable that provides real-time audio feedback for obstacle detection and navigation assistance.",
    category: "AI",
    tags: ["OpenCV", "Raspberry Pi", "TTS", "Python"],
    video: "https://youtu.be/8FhNYJAvp90",
    github: "https://github.com/BENi-Aditya/blindsight",
    featured: true,
    image: "https://images.unsplash.com/photo-1531746790731-6c087fecd65a?w=600&h=400&fit=crop",
    media: [
      "/media/blindsight/1.png",
      "/media/blindsight/2.JPG",
      "/media/blindsight/3.JPG",
      "/media/blindsight/4.jpeg",
      "/media/blindsight/5.jpeg",
      "/media/blindsight/6.jpeg",
      "/media/blindsight/7.jpeg"
    ]
  },
  {
    id: "vitalscan",
    title: "VitalScan",
    tagline: "AI-powered lung disease detection",
    description: "Deep learning model for early detection of lung diseases from X-ray images with high accuracy and fast inference.",
    category: "AI",
    tags: ["TensorFlow", "CNN", "Medical AI", "Python"],
    video: "https://youtu.be/_AQBNQMcyCo",
    github: "https://github.com/BENi-Aditya/vitalscan",
    featured: false,
    image: "https://images.unsplash.com/photo-1559757175-5700dde675bc?w=600&h=400&fit=crop",
    media: [
      "/media/vitalscan/FAQ's.png",
      "/media/vitalscan/Fracture.png",
      "/media/vitalscan/Landing Page.png",
      "/media/vitalscan/Pnemonia.png",
      "/media/vitalscan/TB.png"
    ]
  },
  {
    id: "resoil",
    title: "ReSoil / Yamuna",
    tagline: "River and soil restoration initiative",
    description: "Environmental restoration project focused on river cleanup and soil rehabilitation using technology and community engagement.",
    coCreators: [
      { name: "Prajesh Nair", href: "https://www.linkedin.com/in/prajeshnair/" },
      { name: "Kalash Pandita", href: "https://www.linkedin.com/in/kalash-pandita-6b3b95303/" },
      { name: "Prarthana Mehrotra", href: "https://www.linkedin.com/in/prarthana-mehrotra-865287369/" }
    ],
    category: "Social",
    tags: ["Environmental", "Research", "Impact"],
    video: "https://youtu.be/m2wak1vr1J4",
    github: null,
    featured: false,
    image: "https://images.unsplash.com/photo-1469474968028-56623f02e42e?w=600&h=400&fit=crop",
    media: [
      "/media/resoil-yamuna/1.JPG",
      "/media/resoil-yamuna/2.JPG",
      "/media/resoil-yamuna/3.png",
      "/media/resoil-yamuna/4.png",
      "/media/resoil-yamuna/5.JPG",
      "/media/resoil-yamuna/6.JPG"
    ]
  },
  {
    id: "farmly",
    title: "Farmly Automate",
    tagline: "Smart irrigation automation system",
    description: "IoT-based farm automation with soil sensors, weather integration, and automated water management for optimal crop health.",
    category: "Robotics",
    tags: ["IoT", "Arduino", "Sensors", "Dashboard"],
    video: "https://youtu.be/hzM2Mhqll8w",
    github: "https://github.com/BENi-Aditya/farmly",
    featured: false,
    image: "https://images.unsplash.com/photo-1530836369250-ef72a3f5cda8?w=600&h=400&fit=crop"
  }
];
function Projects() {
  var _a;
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const isSectionInView = useInView(ref, { margin: "-100px" });
  const [activeIndex, setActiveIndex] = useState(0);
  const [direction, setDirection] = useState(0);
  const [mediaIndex, setMediaIndex] = useState(0);
  const toPublicAssetUrl = (src) => {
    return src.startsWith("/") ? encodeURI(src) : src;
  };
  const nextProject = () => {
    setDirection(1);
    setActiveIndex((prev) => (prev + 1) % projects.length);
  };
  const prevProject = () => {
    setDirection(-1);
    setActiveIndex((prev) => (prev - 1 + projects.length) % projects.length);
  };
  const activeProject = projects[activeIndex];
  const activeMedia = activeProject.media;
  useEffect(() => {
    setMediaIndex(0);
  }, [activeIndex]);
  useEffect(() => {
    if (!activeMedia || activeMedia.length <= 1) return;
    if (!isSectionInView) return;
    const id = window.setInterval(() => {
      setMediaIndex((prev) => (prev + 1) % activeMedia.length);
    }, 4500);
    return () => window.clearInterval(id);
  }, [activeProject.id, activeMedia, isSectionInView]);
  const nextMedia = () => {
    if (!activeMedia || activeMedia.length <= 1) return;
    setMediaIndex((prev) => (prev + 1) % activeMedia.length);
  };
  const prevMedia = () => {
    if (!activeMedia || activeMedia.length <= 1) return;
    setMediaIndex((prev) => (prev - 1 + activeMedia.length) % activeMedia.length);
  };
  const slideVariants = {
    enter: (direction2) => ({
      x: direction2 > 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9,
      rotateY: direction2 > 0 ? 15 : -15
    }),
    center: {
      x: 0,
      opacity: 1,
      scale: 1,
      rotateY: 0
    },
    exit: (direction2) => ({
      x: direction2 < 0 ? 300 : -300,
      opacity: 0,
      scale: 0.9,
      rotateY: direction2 < 0 ? 15 : -15
    })
  };
  return /* @__PURE__ */ jsxs("section", { id: "projects", className: "py-20 md:py-24 relative overflow-hidden", ref, children: [
    /* @__PURE__ */ jsxs("div", { className: "absolute inset-0", children: [
      /* @__PURE__ */ jsx("div", { className: "absolute inset-0 grid-bg opacity-10" }),
      /* @__PURE__ */ jsxs("div", { className: "absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px]", children: [
        /* @__PURE__ */ jsx("div", { className: "absolute inset-0 rounded-full border border-primary/10 animate-spin-slow" }),
        /* @__PURE__ */ jsx("div", { className: "absolute inset-8 rounded-full border border-secondary/10 animate-spin-reverse" }),
        /* @__PURE__ */ jsx("div", { className: "absolute inset-16 rounded-full border border-primary/5 animate-spin-slow", style: { animationDuration: "40s" } })
      ] })
    ] }),
    /* @__PURE__ */ jsxs("div", { className: "container mx-auto px-4 md:px-6 relative", children: [
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          animate: isInView ? { opacity: 1, y: 0 } : {},
          transition: { duration: 0.5 },
          className: "text-center mb-16",
          children: [
            /* @__PURE__ */ jsxs(
              motion.div,
              {
                initial: { scale: 0 },
                animate: isInView ? { scale: 1 } : {},
                transition: { duration: 0.5, type: "spring" },
                className: "inline-flex items-center gap-2 px-4 py-2 rounded-full bg-secondary/10 border border-secondary/20 mb-6",
                children: [
                  /* @__PURE__ */ jsx(Layers, { className: "w-4 h-4 text-secondary" }),
                  /* @__PURE__ */ jsx("span", { className: "text-sm font-mono text-secondary", children: "Portfolio" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs("h2", { className: "section-heading text-4xl md:text-5xl", children: [
              "Built with ",
              /* @__PURE__ */ jsx("span", { className: "gradient-text neon-text", children: "Purpose" })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "section-subheading mx-auto mt-4", children: "Each project represents a challenge tackled, a skill learned, and an impact made." })
          ]
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "relative max-w-7xl mx-auto", style: { perspective: "1000px" }, children: [
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: prevProject,
            className: "absolute left-2 md:left-0 top-1/2 -translate-y-1/2 md:-translate-x-16 z-20 p-2 md:p-3 rounded-full bg-card/80 border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all",
            children: /* @__PURE__ */ jsx(ChevronLeft, { className: "w-5 h-5 md:w-6 md:h-6" })
          }
        ),
        /* @__PURE__ */ jsx(
          "button",
          {
            onClick: nextProject,
            className: "absolute right-2 md:right-0 top-1/2 -translate-y-1/2 md:translate-x-16 z-20 p-2 md:p-3 rounded-full bg-card/80 border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all",
            children: /* @__PURE__ */ jsx(ChevronRight, { className: "w-5 h-5 md:w-6 md:h-6" })
          }
        ),
        /* @__PURE__ */ jsx(AnimatePresence, { mode: "wait", custom: direction, children: /* @__PURE__ */ jsx(
          motion.div,
          {
            custom: direction,
            variants: slideVariants,
            initial: "enter",
            animate: "center",
            exit: "exit",
            transition: { duration: 0.5, ease: "easeOut" },
            className: "glass-card overflow-hidden",
            children: /* @__PURE__ */ jsxs("div", { className: "md:grid md:grid-cols-2", children: [
              /* @__PURE__ */ jsxs("div", { className: "relative h-[260px] sm:h-[320px] md:h-auto overflow-hidden", children: [
                /* @__PURE__ */ jsx(
                  motion.img,
                  {
                    src: toPublicAssetUrl(activeMedia ? activeMedia[mediaIndex] : activeProject.image),
                    alt: activeProject.title,
                    className: "w-full h-full object-cover",
                    initial: { scale: 1.1 },
                    animate: { scale: 1 },
                    transition: { duration: 0.5 }
                  },
                  activeMedia ? `${activeProject.id}-${mediaIndex}` : activeProject.id
                ),
                /* @__PURE__ */ jsx("div", { className: "absolute top-4 left-4", children: /* @__PURE__ */ jsx("span", { className: "badge-glow", children: projects[activeIndex].category }) }),
                activeProject.video && /* @__PURE__ */ jsx(
                  "a",
                  {
                    href: activeProject.video,
                    target: "_blank",
                    rel: "noopener noreferrer",
                    className: "absolute bottom-4 left-4 p-4 rounded-full bg-primary/90 text-primary-foreground hover:bg-primary transition-all hover:scale-110",
                    children: /* @__PURE__ */ jsx(Play, { className: "w-6 h-6" })
                  }
                ),
                activeMedia && activeMedia.length > 1 && /* @__PURE__ */ jsxs(Fragment, { children: [
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: prevMedia,
                      "aria-label": "Previous image",
                      className: "absolute left-4 top-1/2 -translate-y-1/2 z-20 p-1 text-muted-foreground hover:text-foreground transition-all",
                      children: /* @__PURE__ */ jsx(ChevronLeft, { className: "w-7 h-7" })
                    }
                  ),
                  /* @__PURE__ */ jsx(
                    "button",
                    {
                      type: "button",
                      onClick: nextMedia,
                      "aria-label": "Next image",
                      className: "absolute right-4 top-1/2 -translate-y-1/2 z-20 p-1 text-muted-foreground hover:text-foreground transition-all",
                      children: /* @__PURE__ */ jsx(ChevronRight, { className: "w-7 h-7" })
                    }
                  )
                ] })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "p-6 sm:p-8 md:p-12", children: /* @__PURE__ */ jsxs(
                motion.div,
                {
                  initial: { opacity: 0, y: 20 },
                  animate: { opacity: 1, y: 0 },
                  transition: { delay: 0.2 },
                  children: [
                    /* @__PURE__ */ jsx("h3", { className: "font-mono font-bold text-3xl mb-2", children: activeProject.title }),
                    /* @__PURE__ */ jsx("p", { className: "text-primary font-medium mb-4", children: activeProject.tagline }),
                    /* @__PURE__ */ jsx("p", { className: "text-muted-foreground mb-6 leading-relaxed", children: activeProject.description }),
                    (activeProject.coCreators || activeProject.coCreator) && /* @__PURE__ */ jsxs("p", { className: "text-sm text-muted-foreground mb-6", children: [
                      "Co-creator",
                      ((_a = activeProject.coCreators) == null ? void 0 : _a.length) > 1 ? "s" : "",
                      ": ",
                      " ",
                      (activeProject.coCreators ?? [activeProject.coCreator]).map(
                        (c, idx, arr) => /* @__PURE__ */ jsxs("span", { children: [
                          /* @__PURE__ */ jsx(
                            "a",
                            {
                              href: c.href,
                              target: "_blank",
                              rel: "noopener noreferrer",
                              className: "text-primary hover:underline",
                              children: c.name
                            }
                          ),
                          idx < arr.length - 1 ? ", " : ""
                        ] }, c.href)
                      )
                    ] }),
                    /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-2 mb-6", children: activeProject.tags.map((tag) => /* @__PURE__ */ jsx(
                      "span",
                      {
                        className: "px-3 py-1 text-xs font-mono rounded-full bg-muted/50 text-muted-foreground border border-border/50",
                        children: tag
                      },
                      tag
                    )) }),
                    /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-4", children: [
                      activeProject.video && /* @__PURE__ */ jsx(Button, { variant: "hero", size: "sm", asChild: true, children: /* @__PURE__ */ jsxs("a", { href: activeProject.video, target: "_blank", rel: "noopener noreferrer", children: [
                        /* @__PURE__ */ jsx(Play, { className: "w-4 h-4 mr-2" }),
                        "Watch Demo"
                      ] }) }),
                      activeProject.github && /* @__PURE__ */ jsx(Button, { variant: "glass", size: "sm", asChild: true, children: /* @__PURE__ */ jsxs("a", { href: activeProject.github, target: "_blank", rel: "noopener noreferrer", children: [
                        /* @__PURE__ */ jsx(Github, { className: "w-4 h-4 mr-2" }),
                        "View Code"
                      ] }) })
                    ] })
                  ]
                }
              ) })
            ] })
          },
          activeIndex
        ) })
      ] }),
      /* @__PURE__ */ jsx("div", { className: "flex justify-center gap-3 mt-8", children: projects.map((project, index) => /* @__PURE__ */ jsx(
        motion.button,
        {
          onClick: () => {
            setDirection(index > activeIndex ? 1 : -1);
            setActiveIndex(index);
          },
          className: `relative overflow-hidden rounded-lg transition-all duration-300 ${activeIndex === index ? "w-20 h-2 bg-primary" : "w-2 h-2 bg-muted-foreground/30 hover:bg-muted-foreground/50"}`,
          whileHover: { scale: 1.2 },
          children: activeIndex === index && /* @__PURE__ */ jsx(
            motion.div,
            {
              className: "absolute inset-0 bg-secondary",
              initial: { x: "-100%" },
              animate: { x: "100%" },
              transition: { duration: 2, repeat: Infinity },
              style: { opacity: 0.5 }
            }
          )
        },
        project.id
      )) }),
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          animate: isInView ? { opacity: 1, y: 0 } : {},
          transition: { duration: 0.5, delay: 0.3 },
          className: "flex flex-col sm:flex-row justify-center gap-6 sm:gap-8 mt-10 sm:mt-12 text-center",
          children: [
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("div", { className: "text-2xl font-bold font-mono text-primary", children: projects.length }),
              /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground uppercase tracking-wider", children: "Projects" })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "hidden sm:block w-px bg-border" }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("div", { className: "text-2xl font-bold font-mono text-secondary", children: projects.filter((p) => p.category === "AI").length }),
              /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground uppercase tracking-wider", children: "AI Projects" })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "hidden sm:block w-px bg-border" }),
            /* @__PURE__ */ jsxs("div", { children: [
              /* @__PURE__ */ jsx("div", { className: "text-2xl font-bold font-mono text-primary", children: projects.filter((p) => p.featured).length }),
              /* @__PURE__ */ jsx("div", { className: "text-xs text-muted-foreground uppercase tracking-wider", children: "Featured" })
            ] })
          ]
        }
      )
    ] })
  ] });
}
function getGithubRepoPath(url) {
  try {
    const u = new URL(url);
    return u.pathname.replace(/^\//, "").replace(/\.git$/, "");
  } catch {
    return "";
  }
}
const startups = [
  {
    id: "openbuilder",
    name: "OpenBuilder",
    tagline: "Instagram for nerds — showcase your projects visually, connect with builders",
    description: "I'm building Instagram for nerds. OpenBuilder is a platform where student developers, hackers, founders, designers, and makers can showcase their projects through beautiful visual profiles, discover what others are building, find hackathon teammates, and connect with ambitious builders around the world. Instead of letting projects disappear inside GitHub repositories, OpenBuilder turns them into shareable stories with screenshots, demos, documentation, and progress updates, creating a community where building in public is the norm and great ideas can find collaborators, recognition, and opportunities.",
    status: "Currently Building",
    stage: "About to Launch",
    website: "https://openbuilder.in",
    videoMain: null,
    videoShort: null,
    github: "https://github.com/BENi-Aditya/Open-Builder-MVP",
    features: [
      { icon: Sparkles, text: "Beautiful project profiles" },
      { icon: Users, text: "Find hackathon teammates" },
      { icon: Rocket, text: "Build in public" }
    ],
    color: "primary",
    image: "/og-image.png"
  },
  {
    id: "vibecode",
    name: "VibeCode",
    tagline: "AI-first cloud IDE that helps developers go from prompt → code → deploy",
    description: "VibeCode is an AI-powered online IDE that helps developers move from ideas to working code. It includes an ideation panel for refining concepts and structuring solutions before implementation.\n\nEverything runs in the browser no downloads or setup. Languages, dependencies, and modules are managed on the server, so users can focus purely on building. A dedicated teaching mode explains core programming concepts step by step, helping VibeCoders learn the logic behind the code, not just the syntax.",
    status: "Pre-revenue",
    stage: "Prototype",
    website: "https://vibecode.org.in",
    videoMain: "https://youtu.be/qky4DxjHTt4",
    videoShort: "https://www.youtube.com/shorts/FM0iGzQLhxs",
    github: "https://github.com/BENi-Aditya/VibeCode-MVP",
    features: [
      { icon: Sparkles, text: "AI-powered code generation" },
      { icon: Zap, text: "Instant deployments" },
      { icon: Users, text: "Real-time collaboration" }
    ],
    color: "primary"
  },
  {
    id: "watchalong",
    name: "Watch-Along",
    tagline: "Lightweight synchronized watch platform for friends and study groups",
    description: "Watch movies and YouTube videos together, in real time. Everyone stays perfectly in sync—if one person pauses, it pauses for everyone.\n\nThe experience goes beyond shared playback. Built-in video calling lets you see reactions as they happen, making remote watching feel closer to being in the same room.\n\nThere’s also a quiet bonus most people don’t notice: it removes ads, keeping the focus on the content and the moment.",
    status: "Active",
    stage: "Beta",
    website: "https://watch-along.vercel.app/",
    videoMain: null,
    videoShort: null,
    github: "https://github.com/BENi-Aditya/WatchAlong",
    features: [
      { icon: Zap, text: "Low-latency sync" },
      { icon: Users, text: "Built-in chat" },
      { icon: Sparkles, text: "Easy room creation" }
    ],
    color: "secondary"
  }
];
function Startups() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  const [activeStartup, setActiveStartup] = useState(0);
  const nextStartupIndex = (activeStartup + 1) % startups.length;
  const prevStartupIndex = (activeStartup - 1 + startups.length) % startups.length;
  const nextStartupName = startups[nextStartupIndex].name;
  return /* @__PURE__ */ jsxs("section", { id: "startups", className: "py-20 md:py-24 relative overflow-hidden", ref, children: [
    /* @__PURE__ */ jsx("div", { className: "absolute inset-0", children: /* @__PURE__ */ jsx("div", { className: "absolute top-0 left-1/2 -translate-x-1/2 w-[800px] h-[800px] rounded-full bg-primary/5 blur-[200px]" }) }),
    /* @__PURE__ */ jsxs("div", { className: "container mx-auto px-4 md:px-6 relative", children: [
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          animate: isInView ? { opacity: 1, y: 0 } : {},
          transition: { duration: 0.5 },
          className: "text-center mb-16",
          children: [
            /* @__PURE__ */ jsxs(
              motion.div,
              {
                initial: { scale: 0 },
                animate: isInView ? { scale: 1 } : {},
                transition: { duration: 0.5, type: "spring" },
                className: "inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 border border-primary/20 mb-6",
                children: [
                  /* @__PURE__ */ jsx(Rocket, { className: "w-4 h-4 text-primary" }),
                  /* @__PURE__ */ jsx("span", { className: "text-sm font-mono text-primary", children: "Three live Pre-Seed Projects" })
                ]
              }
            ),
            /* @__PURE__ */ jsxs("h2", { className: "section-heading text-4xl md:text-5xl", children: [
              "What I'm ",
              /* @__PURE__ */ jsx("span", { className: "gradient-text neon-text", children: "Building" })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "section-subheading mx-auto mt-4", children: "Pre-revenue products I'm actively developing. Looking for collaborators and early testers." })
          ]
        }
      ),
      /* @__PURE__ */ jsx("div", { className: "flex flex-wrap justify-center gap-3 sm:gap-4 mb-10 sm:mb-12", children: startups.map((startup, index) => /* @__PURE__ */ jsx(
        motion.button,
        {
          onClick: () => setActiveStartup(index),
          className: `px-4 sm:px-6 py-2.5 sm:py-3 rounded-full font-mono text-sm transition-all duration-300 ${activeStartup === index ? "bg-primary text-primary-foreground shadow-lg shadow-primary/30" : "bg-card/50 text-muted-foreground hover:bg-card border border-border/50"}`,
          whileHover: { scale: 1.05 },
          whileTap: { scale: 0.95 },
          children: startup.name
        },
        startup.id
      )) }),
      /* @__PURE__ */ jsx(
        motion.div,
        {
          initial: { opacity: 0, y: 30, rotateX: -10 },
          animate: { opacity: 1, y: 0, rotateX: 0 },
          exit: { opacity: 0, y: -30 },
          transition: { duration: 0.5, type: "spring" },
          className: "max-w-5xl mx-auto",
          children: /* @__PURE__ */ jsxs("div", { className: "relative", children: [
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setActiveStartup(prevStartupIndex),
                "aria-label": "Previous project",
                className: "absolute left-2 md:left-[-84px] lg:left-[-120px] top-1/2 -translate-y-1/2 z-40 p-3 md:p-4 rounded-full bg-card/80 border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all shadow-lg",
                children: /* @__PURE__ */ jsx(ChevronLeft, { className: "w-5 h-5 md:w-6 md:h-6" })
              }
            ),
            /* @__PURE__ */ jsx(
              "button",
              {
                type: "button",
                onClick: () => setActiveStartup(nextStartupIndex),
                "aria-label": `Next: ${nextStartupName}`,
                className: "absolute right-2 md:right-[-84px] lg:right-[-120px] top-1/2 -translate-y-1/2 z-40 p-3 md:p-4 rounded-full bg-card/80 border border-border/50 text-muted-foreground hover:text-foreground hover:border-primary/50 transition-all shadow-lg",
                children: /* @__PURE__ */ jsx(ChevronRight, { className: "w-5 h-5 md:w-6 md:h-6" })
              }
            ),
            /* @__PURE__ */ jsxs("div", { className: "glass-card overflow-hidden relative group", children: [
              /* @__PURE__ */ jsx("div", { className: "absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500", children: /* @__PURE__ */ jsx("div", { className: "absolute inset-[-2px] bg-gradient-to-r from-primary via-secondary to-primary rounded-xl animate-spin-slow opacity-30 blur-sm" }) }),
              /* @__PURE__ */ jsx("div", { className: "relative bg-card/90 rounded-xl overflow-hidden", children: /* @__PURE__ */ jsxs("div", { className: "lg:grid lg:grid-cols-2 gap-0", children: [
                /* @__PURE__ */ jsxs("div", { className: "relative p-6 sm:p-8 lg:p-12 bg-gradient-to-br from-primary/10 to-secondary/5", children: [
                  /* @__PURE__ */ jsx("div", { className: "absolute inset-0 overflow-hidden", children: [...Array(5)].map((_, i) => /* @__PURE__ */ jsx(
                    motion.div,
                    {
                      className: "absolute w-2 h-2 rounded-full bg-primary/30",
                      style: {
                        left: `${20 + i * 15}%`,
                        top: `${30 + i % 3 * 20}%`
                      },
                      animate: {
                        y: [0, -20, 0],
                        opacity: [0.3, 0.8, 0.3]
                      },
                      transition: {
                        duration: 3 + i,
                        repeat: Infinity,
                        delay: i * 0.5
                      }
                    },
                    i
                  )) }),
                  /* @__PURE__ */ jsxs("div", { className: "relative z-10", children: [
                    /* @__PURE__ */ jsxs("div", { className: "flex gap-2 mb-6", children: [
                      /* @__PURE__ */ jsx("span", { className: "badge-glow", children: startups[activeStartup].status }),
                      /* @__PURE__ */ jsx("span", { className: "badge-secondary", children: startups[activeStartup].stage })
                    ] }),
                    /* @__PURE__ */ jsxs("div", { className: "relative inline-block mb-4", children: [
                      /* @__PURE__ */ jsx("h3", { className: "font-mono font-bold text-4xl lg:text-5xl", children: startups[activeStartup].name }),
                      /* @__PURE__ */ jsx(
                        motion.div,
                        {
                          className: "absolute bottom-0 left-0 h-1 bg-gradient-to-r from-primary to-secondary rounded-full",
                          initial: { width: 0 },
                          animate: { width: "100%" },
                          transition: { duration: 0.8, delay: 0.2 }
                        }
                      )
                    ] }),
                    /* @__PURE__ */ jsx("p", { className: "text-muted-foreground text-lg mb-8 leading-relaxed", children: startups[activeStartup].tagline }),
                    /* @__PURE__ */ jsx("div", { className: "space-y-4", children: startups[activeStartup].features.map((feature, i) => /* @__PURE__ */ jsxs(
                      motion.div,
                      {
                        className: "flex items-center gap-3 group/feature",
                        initial: { opacity: 0, x: -20 },
                        animate: { opacity: 1, x: 0 },
                        transition: { delay: 0.3 + i * 0.1 },
                        children: [
                          /* @__PURE__ */ jsx("div", { className: "p-2 rounded-lg bg-primary/10 group-hover/feature:bg-primary/20 transition-colors", children: /* @__PURE__ */ jsx(feature.icon, { className: "w-4 h-4 text-primary" }) }),
                          /* @__PURE__ */ jsx("span", { className: "text-sm text-muted-foreground group-hover/feature:text-foreground transition-colors", children: feature.text })
                        ]
                      },
                      i
                    )) })
                  ] })
                ] }),
                /* @__PURE__ */ jsxs("div", { className: "p-6 sm:p-8 lg:p-12 flex flex-col justify-between", children: [
                  /* @__PURE__ */ jsxs("div", { children: [
                    /* @__PURE__ */ jsx("p", { className: "text-muted-foreground mb-8 leading-relaxed text-lg whitespace-pre-line", children: startups[activeStartup].description }),
                    startups[activeStartup].image ? /* @__PURE__ */ jsx(
                      "a",
                      {
                        href: startups[activeStartup].website,
                        target: "_blank",
                        rel: "noopener noreferrer",
                        className: "block mb-8 rounded-xl overflow-hidden border border-border/50 bg-muted/20 hover:border-primary/30 transition-colors",
                        children: /* @__PURE__ */ jsx(
                          "img",
                          {
                            src: startups[activeStartup].image,
                            alt: `${startups[activeStartup].name} preview`,
                            className: "w-full h-auto",
                            loading: "lazy"
                          }
                        )
                      }
                    ) : startups[activeStartup].github ? /* @__PURE__ */ jsx(
                      "a",
                      {
                        href: startups[activeStartup].github,
                        target: "_blank",
                        rel: "noopener noreferrer",
                        className: "block mb-8 rounded-xl overflow-hidden border border-border/50 bg-muted/20 hover:border-primary/30 transition-colors",
                        children: /* @__PURE__ */ jsx(
                          "img",
                          {
                            src: `https://opengraph.githubassets.com/1/${getGithubRepoPath(startups[activeStartup].github)}`,
                            alt: `${startups[activeStartup].name} GitHub preview`,
                            className: "w-full h-auto",
                            loading: "lazy"
                          }
                        )
                      }
                    ) : null,
                    startups[activeStartup].videoMain && /* @__PURE__ */ jsx(
                      motion.div,
                      {
                        className: "mb-8 group/video",
                        whileHover: { scale: 1.02 },
                        transition: { type: "spring", stiffness: 300 },
                        children: /* @__PURE__ */ jsx("div", { className: "aspect-video rounded-xl overflow-hidden border border-border/50 bg-muted/30 relative", children: /* @__PURE__ */ jsx(
                          "iframe",
                          {
                            src: startups[activeStartup].videoMain.replace("youtu.be/", "youtube.com/embed/").split("?")[0],
                            title: `${startups[activeStartup].name} Demo`,
                            allow: "accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture",
                            allowFullScreen: true,
                            className: "w-full h-full"
                          }
                        ) })
                      }
                    )
                  ] }),
                  /* @__PURE__ */ jsxs("div", { className: "flex flex-wrap items-center gap-3 sm:gap-4", children: [
                    /* @__PURE__ */ jsx(Button, { variant: "hero", size: "xl", asChild: true, className: "group mr-auto", children: /* @__PURE__ */ jsxs("a", { href: startups[activeStartup].website, target: "_blank", rel: "noopener noreferrer", children: [
                      "Visit ",
                      startups[activeStartup].name,
                      /* @__PURE__ */ jsx(ArrowRight, { className: "w-4 h-4 ml-2 group-hover:translate-x-1 transition-transform" })
                    ] }) }),
                    startups[activeStartup].github && /* @__PURE__ */ jsx(Button, { variant: "glass", size: "lg", asChild: true, children: /* @__PURE__ */ jsxs("a", { href: startups[activeStartup].github, target: "_blank", rel: "noopener noreferrer", children: [
                      /* @__PURE__ */ jsx(Github, { className: "w-4 h-4 mr-2" }),
                      "GitHub"
                    ] }) }),
                    startups[activeStartup].id === "vibecode" && /* @__PURE__ */ jsx(Button, { variant: "glass", size: "lg", asChild: true, children: /* @__PURE__ */ jsxs("a", { href: "https://www.youtube.com/@BENiTech-o8o/videos", target: "_blank", rel: "noopener noreferrer", children: [
                      /* @__PURE__ */ jsx(Youtube, { className: "w-4 h-4 mr-2" }),
                      "YouTube"
                    ] }) })
                  ] })
                ] })
              ] }) })
            ] })
          ] })
        },
        activeStartup
      ),
      /* @__PURE__ */ jsx("div", { className: "flex justify-center gap-2 mt-8", children: startups.map((_, index) => /* @__PURE__ */ jsx(
        motion.button,
        {
          onClick: () => setActiveStartup(index),
          className: `w-2 h-2 rounded-full transition-all duration-300 ${activeStartup === index ? "bg-primary w-8" : "bg-muted-foreground/30 hover:bg-muted-foreground/50"}`,
          whileHover: { scale: 1.2 }
        },
        index
      )) })
    ] })
  ] });
}
const stats = [
  { icon: Trophy, value: "Top 10", label: "WRO Nationals" },
  { icon: Medal, value: "20+", label: "Competition Awards" },
  { icon: Star, value: "2×", label: "Science Captain" }
];
const achievements = [
  {
    category: "International",
    items: [
      { name: "Eurekathon 2025 International Hackathon", position: "3rd Position" },
      { name: "CS Base Hack4Health International Hackathon", position: "Winner (twice)" },
      { name: "Hidden Leaf International Hackathon", position: "2nd Position" },
      { name: "Hackbro International Hackathon", position: "1st Position" },
      { name: "2025 UNity Hacks International Hackathon", position: "1st Position" },
      { name: "International Student Bloomathon 2025", position: "1st Position" },
      { name: "Hackfordge International Hackathon", position: "2nd Position" },
      { name: "HawkHacks International Hackathon", position: "Winner" }
    ]
  },
  {
    category: "National",
    items: [
      { name: "WRO - Nationals", position: "Golden Badge - Top-10" },
      { name: "WRO - Regionals", position: "2nd Position" },
      { name: "Kshitij IIT-KGP National Aeromodelling Comp.", position: "Cleared Round 1" },
      { name: "Eureka IIT Bombay", position: "Cleared Round 1" },
      { name: "ECell IIT Kanpur", position: "Cleared Round 1" },
      { name: "Soarfest National Aeromodelling Comp.", position: "2nd Position" },
      { name: "Sharda University National Hackathon", position: "4th Position 2025" },
      { name: "Sharda University National Hackathon", position: "4th Position 2023" },
      { name: "INFINITUS DPS-GZB", position: "2nd Position" },
      { name: "Vivo Ignite National Innovation Comp.", position: "Top 100 out of 1900" },
      { name: "AFS National Business Pitch Comp.", position: "3rd Position" }
    ]
  },
  {
    category: "School",
    items: [
      { name: "Elected Science Captain", position: "2023" },
      { name: "Elected Science Captain", position: "2024" },
      { name: "Intraschool Innovation Month Seniors", position: "1st Position" },
      { name: "Intraschool Innovation Month Juniors", position: "2nd Position" },
      { name: "Intraclass Science Month", position: "2nd Position" }
    ]
  }
];
function Achievements() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  return /* @__PURE__ */ jsxs("section", { id: "achievements", className: "py-20 md:py-24 relative", ref, children: [
    /* @__PURE__ */ jsx("div", { className: "absolute inset-0 grid-bg opacity-20" }),
    /* @__PURE__ */ jsxs("div", { className: "container mx-auto px-4 md:px-6 relative", children: [
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          animate: isInView ? { opacity: 1, y: 0 } : {},
          transition: { duration: 0.5 },
          className: "text-center mb-16",
          children: [
            /* @__PURE__ */ jsx("span", { className: "badge-glow mb-4 inline-block", children: "Achievements" }),
            /* @__PURE__ */ jsxs("h2", { className: "section-heading", children: [
              "Track record of ",
              /* @__PURE__ */ jsx("span", { className: "gradient-text", children: "excellence" })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "section-subheading mx-auto", children: "A selection of competitions, hackathons, and recognition across multiple domains." })
          ]
        }
      ),
      /* @__PURE__ */ jsx(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          animate: isInView ? { opacity: 1, y: 0 } : {},
          transition: { duration: 0.5, delay: 0.1 },
          className: "flex flex-wrap items-stretch justify-center gap-4 mb-12 sm:mb-16",
          children: stats.map((stat, index) => /* @__PURE__ */ jsxs(
            motion.div,
            {
              initial: { opacity: 0, scale: 0.9 },
              animate: isInView ? { opacity: 1, scale: 1 } : {},
              transition: { duration: 0.4, delay: 0.2 + index * 0.1 },
              className: "glass-card p-6 text-center group hover:border-primary/30 transition-all w-full sm:w-[280px]",
              children: [
                /* @__PURE__ */ jsx("div", { className: "inline-flex items-center justify-center w-12 h-12 rounded-xl bg-primary/10 border border-primary/20 mb-4 group-hover:scale-110 transition-transform", children: /* @__PURE__ */ jsx(stat.icon, { className: "w-6 h-6 text-primary" }) }),
                /* @__PURE__ */ jsx("div", { className: "text-3xl font-bold font-mono text-primary mb-1", children: stat.value }),
                /* @__PURE__ */ jsx("div", { className: "text-sm text-muted-foreground", children: stat.label })
              ]
            },
            stat.label
          ))
        }
      ),
      /* @__PURE__ */ jsx("div", { className: "grid md:grid-cols-2 gap-6", children: achievements.map((category, catIndex) => /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 30 },
          animate: isInView ? { opacity: 1, y: 0 } : {},
          transition: { duration: 0.5, delay: 0.3 + catIndex * 0.1 },
          className: `glass-card p-6 ${category.category === "School" ? "md:col-span-2" : ""}`,
          children: [
            /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-6", children: [
              category.category === "International" && /* @__PURE__ */ jsx(Globe, { className: "w-5 h-5 text-primary" }),
              category.category === "National" && /* @__PURE__ */ jsx(Trophy, { className: "w-5 h-5 text-primary" }),
              category.category === "Hackathons" && /* @__PURE__ */ jsx(Award, { className: "w-5 h-5 text-primary" }),
              category.category === "School" && /* @__PURE__ */ jsx(School, { className: "w-5 h-5 text-primary" }),
              /* @__PURE__ */ jsx("h3", { className: "font-mono font-bold text-xl", children: category.category })
            ] }),
            /* @__PURE__ */ jsx(
              "div",
              {
                className: category.category === "School" ? "grid sm:grid-cols-2 gap-3 sm:gap-x-8" : "space-y-3",
                children: category.items.map((item, i) => /* @__PURE__ */ jsxs(
                  "div",
                  {
                    className: `flex items-center justify-between py-2 border-b border-border/30 last:border-0 ${category.category === "School" ? "sm:border-b-0 sm:border-t sm:border-border/30 sm:py-3" : ""}`,
                    children: [
                      /* @__PURE__ */ jsx("span", { className: "text-sm text-muted-foreground", children: item.name }),
                      /* @__PURE__ */ jsx("span", { className: "text-xs font-mono text-primary bg-primary/10 px-2 py-1 rounded-full", children: item.position })
                    ]
                  },
                  i
                ))
              }
            )
          ]
        },
        category.category
      )) })
    ] })
  ] });
}
const socialLinks = [
  { name: "GitHub", icon: Github, href: "https://github.com/BENi-Aditya", color: "hover:text-foreground" },
  { name: "YouTube", icon: Youtube, href: "https://www.youtube.com/@BENiTech-o8o/videos", color: "hover:text-red-400" },
  { name: "LinkedIn", icon: Linkedin, href: "https://www.linkedin.com/in/aditya-tripathi-55371533b/", color: "hover:text-blue-400" },
  { name: "Email", icon: Mail, href: "mailto:aditya.tripathi.beni@gmail.com", color: "hover:text-primary" }
];
function Contact() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  return /* @__PURE__ */ jsxs("section", { id: "contact", className: "py-20 md:py-24 relative", ref, children: [
    /* @__PURE__ */ jsx("div", { className: "absolute inset-0 grid-bg-dots opacity-20" }),
    /* @__PURE__ */ jsx("div", { className: "absolute bottom-0 left-1/2 -translate-x-1/2 w-[800px] h-[400px] bg-primary/10 rounded-full blur-[150px]" }),
    /* @__PURE__ */ jsxs("div", { className: "container mx-auto px-4 md:px-6 relative", children: [
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          animate: isInView ? { opacity: 1, y: 0 } : {},
          transition: { duration: 0.5 },
          className: "text-center mb-16",
          children: [
            /* @__PURE__ */ jsx("span", { className: "badge-glow mb-4 inline-block", children: "Contact" }),
            /* @__PURE__ */ jsxs("h2", { className: "section-heading", children: [
              "Let's ",
              /* @__PURE__ */ jsx("span", { className: "gradient-text", children: "connect" })
            ] }),
            /* @__PURE__ */ jsx("p", { className: "section-subheading mx-auto", children: "Interested in working together? Send an email or message on LinkedIn." })
          ]
        }
      ),
      /* @__PURE__ */ jsx("div", { className: "max-w-xl mx-auto flex flex-col items-center gap-6 sm:gap-8", children: /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 30 },
          animate: isInView ? { opacity: 1, y: 0 } : {},
          transition: { duration: 0.5, delay: 0.1 },
          className: "w-full space-y-6 text-center",
          children: [
            /* @__PURE__ */ jsxs("div", { className: "glass-card p-5 sm:p-6", children: [
              /* @__PURE__ */ jsxs("h3", { className: "font-mono font-bold text-lg mb-4 flex items-center justify-center gap-2", children: [
                /* @__PURE__ */ jsx(Calendar, { className: "w-5 h-5 text-primary" }),
                "Quick Connect"
              ] }),
              /* @__PURE__ */ jsx("p", { className: "text-sm text-muted-foreground mb-4", children: "Prefer a direct conversation? Send an email or message on LinkedIn." }),
              /* @__PURE__ */ jsxs("div", { className: "space-y-3", children: [
                /* @__PURE__ */ jsx(Button, { variant: "hero", className: "w-full", asChild: true, children: /* @__PURE__ */ jsxs("a", { href: "mailto:aditya.tripathi.beni@gmail.com", children: [
                  /* @__PURE__ */ jsx(Mail, { className: "w-4 h-4 mr-2" }),
                  "Send Email"
                ] }) }),
                /* @__PURE__ */ jsx(Button, { variant: "hero-outline", className: "w-full", asChild: true, children: /* @__PURE__ */ jsxs(
                  "a",
                  {
                    href: "https://www.linkedin.com/in/aditya-tripathi-55371533b/",
                    target: "_blank",
                    rel: "noopener noreferrer",
                    children: [
                      /* @__PURE__ */ jsx(Linkedin, { className: "w-4 h-4 mr-2" }),
                      "Message on LinkedIn"
                    ]
                  }
                ) })
              ] })
            ] }),
            /* @__PURE__ */ jsxs("div", { className: "glass-card p-5 sm:p-6", children: [
              /* @__PURE__ */ jsx("h3", { className: "font-mono font-bold text-lg mb-4", children: "Find me online" }),
              /* @__PURE__ */ jsx("div", { className: "flex flex-wrap gap-3 justify-center", children: socialLinks.map((link) => /* @__PURE__ */ jsxs(
                "a",
                {
                  href: link.href,
                  target: "_blank",
                  rel: "noopener noreferrer",
                  className: `flex items-center gap-2 px-4 py-2 rounded-lg bg-muted/50 text-muted-foreground ${link.color} transition-all hover:bg-muted w-full sm:w-auto justify-center`,
                  children: [
                    /* @__PURE__ */ jsx(link.icon, { className: "w-4 h-4" }),
                    /* @__PURE__ */ jsx("span", { className: "text-sm font-medium", children: link.name })
                  ]
                },
                link.name
              )) })
            ] }),
            /* @__PURE__ */ jsx("div", { className: "glass-card p-4 font-mono text-xs", children: /* @__PURE__ */ jsxs("code", { className: "text-muted-foreground", children: [
              /* @__PURE__ */ jsx("span", { className: "text-secondary", children: "await" }),
              " ",
              /* @__PURE__ */ jsx("span", { className: "text-primary", children: "connect" }),
              "(",
              "{",
              /* @__PURE__ */ jsx("br", {}),
              /* @__PURE__ */ jsx("span", { className: "ml-4", children: "from: " }),
              /* @__PURE__ */ jsx("span", { className: "text-green-400", children: '"you"' }),
              ",",
              /* @__PURE__ */ jsx("br", {}),
              /* @__PURE__ */ jsx("span", { className: "ml-4", children: "to: " }),
              /* @__PURE__ */ jsx("span", { className: "text-green-400", children: '"BENi"' }),
              ",",
              /* @__PURE__ */ jsx("br", {}),
              /* @__PURE__ */ jsx("span", { className: "ml-4", children: "reason: " }),
              /* @__PURE__ */ jsx("span", { className: "text-green-400", children: '"build something amazing"' }),
              /* @__PURE__ */ jsx("br", {}),
              "}",
              ");"
            ] }) })
          ]
        }
      ) })
    ] })
  ] });
}
function Credentials() {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });
  return /* @__PURE__ */ jsxs("section", { id: "credentials", className: "py-20 md:py-24 relative", ref, children: [
    /* @__PURE__ */ jsx("div", { className: "absolute inset-0 grid-bg-dots opacity-10" }),
    /* @__PURE__ */ jsxs("div", { className: "container mx-auto px-4 md:px-6 relative", children: [
      /* @__PURE__ */ jsxs(
        motion.div,
        {
          initial: { opacity: 0, y: 20 },
          animate: isInView ? { opacity: 1, y: 0 } : {},
          transition: { duration: 0.5 },
          className: "text-center mb-12",
          children: [
            /* @__PURE__ */ jsx("span", { className: "badge-glow mb-4 inline-block", children: "Credentials" }),
            /* @__PURE__ */ jsxs("h2", { className: "section-heading", children: [
              "Internships & ",
              /* @__PURE__ */ jsx("span", { className: "gradient-text", children: "Courses" })
            ] })
          ]
        }
      ),
      /* @__PURE__ */ jsxs("div", { className: "max-w-5xl mx-auto grid lg:grid-cols-2 gap-6 md:gap-8", children: [
        /* @__PURE__ */ jsxs(
          motion.div,
          {
            initial: { opacity: 0, y: 20 },
            animate: isInView ? { opacity: 1, y: 0 } : {},
            transition: { duration: 0.5, delay: 0.1 },
            className: "glass-card p-6 sm:p-8",
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
                /* @__PURE__ */ jsx("div", { className: "p-2 rounded-lg bg-primary/10 border border-primary/20", children: /* @__PURE__ */ jsx(Briefcase, { className: "w-5 h-5 text-primary" }) }),
                /* @__PURE__ */ jsx("h3", { className: "font-mono font-bold text-lg", children: "Internships" })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-4", children: [
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("div", { className: "text-sm text-muted-foreground", children: "Full Stack Developer" }),
                  /* @__PURE__ */ jsx("div", { className: "font-medium", children: "Defronix" })
                ] }),
                /* @__PURE__ */ jsx(FileText, { className: "w-5 h-5 text-muted-foreground" })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "mt-6 rounded-xl overflow-hidden border border-border/50 bg-muted/20", children: /* @__PURE__ */ jsx(
                "object",
                {
                  data: "/certificates/defronix-certificate.pdf",
                  type: "application/pdf",
                  className: "w-full h-64 sm:h-[420px]"
                }
              ) }),
              /* @__PURE__ */ jsxs("div", { className: "mt-6 flex flex-wrap items-center gap-3", children: [
                /* @__PURE__ */ jsx(Button, { variant: "glass", size: "sm", asChild: true, children: /* @__PURE__ */ jsxs("a", { href: "/certificates/defronix-certificate.pdf", target: "_blank", rel: "noopener noreferrer", children: [
                  /* @__PURE__ */ jsx(ExternalLink, { className: "w-4 h-4 mr-2" }),
                  "Open PDF"
                ] }) }),
                /* @__PURE__ */ jsx(Button, { variant: "glass", size: "sm", asChild: true, children: /* @__PURE__ */ jsx("a", { href: "/certificates/defronix-certificate.pdf", download: true, children: "Download" }) })
              ] })
            ]
          }
        ),
        /* @__PURE__ */ jsxs(
          motion.div,
          {
            initial: { opacity: 0, y: 20 },
            animate: isInView ? { opacity: 1, y: 0 } : {},
            transition: { duration: 0.5, delay: 0.2 },
            className: "glass-card p-6 sm:p-8",
            children: [
              /* @__PURE__ */ jsxs("div", { className: "flex items-center gap-3 mb-4", children: [
                /* @__PURE__ */ jsx("div", { className: "p-2 rounded-lg bg-secondary/10 border border-secondary/20", children: /* @__PURE__ */ jsx(GraduationCap, { className: "w-5 h-5 text-secondary" }) }),
                /* @__PURE__ */ jsx("h3", { className: "font-mono font-bold text-lg", children: "Courses" })
              ] }),
              /* @__PURE__ */ jsxs("div", { className: "flex items-start justify-between gap-4", children: [
                /* @__PURE__ */ jsxs("div", { children: [
                  /* @__PURE__ */ jsx("div", { className: "text-sm text-muted-foreground", children: "Introduction to AI and Data Science" }),
                  /* @__PURE__ */ jsx("div", { className: "font-medium", children: "IIT Madras" })
                ] }),
                /* @__PURE__ */ jsx(Image, { className: "w-5 h-5 text-muted-foreground" })
              ] }),
              /* @__PURE__ */ jsx("div", { className: "mt-6 rounded-xl overflow-hidden border border-border/50 bg-muted/20", children: /* @__PURE__ */ jsx(
                "img",
                {
                  src: "/certificates/iit-madras-ai-ds.jpg",
                  alt: "Introduction to AI and Data Science certificate",
                  className: "w-full h-64 sm:h-[420px] object-cover",
                  loading: "lazy"
                }
              ) }),
              /* @__PURE__ */ jsx("div", { className: "mt-6", children: /* @__PURE__ */ jsx(Button, { variant: "glass", size: "sm", asChild: true, children: /* @__PURE__ */ jsxs("a", { href: "/certificates/iit-madras-ai-ds.jpg", target: "_blank", rel: "noopener noreferrer", children: [
                /* @__PURE__ */ jsx(ExternalLink, { className: "w-4 h-4 mr-2" }),
                "Open Image"
              ] }) }) })
            ]
          }
        )
      ] })
    ] })
  ] });
}
function CursorGlow() {
  const containerRef = useRef(null);
  const [particles, setParticles] = useState([]);
  const [isCompactView, setIsCompactView] = useState(false);
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const springConfig = { damping: 25, stiffness: 150 };
  const cursorX = useSpring(mouseX, springConfig);
  const cursorY = useSpring(mouseY, springConfig);
  useEffect(() => {
    const mediaQuery = window.matchMedia("(max-width: 1024px)");
    const updateView = () => setIsCompactView(mediaQuery.matches);
    updateView();
    mediaQuery.addEventListener("change", updateView);
    return () => mediaQuery.removeEventListener("change", updateView);
  }, []);
  useEffect(() => {
    const initialParticles = [];
    const particleCount = isCompactView ? 28 : 50;
    const sizeRange = isCompactView ? 3 : 4;
    for (let i = 0; i < particleCount; i++) {
      initialParticles.push({
        id: i,
        x: Math.random() * window.innerWidth,
        y: Math.random() * window.innerHeight,
        size: Math.random() * sizeRange + 1,
        opacity: Math.random() * 0.5 + 0.1,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5
      });
    }
    setParticles(initialParticles);
    mouseX.set(window.innerWidth / 2);
    mouseY.set(window.innerHeight / 2);
  }, [isCompactView, mouseX, mouseY]);
  useEffect(() => {
    if (isCompactView) return;
    const handleMouseMove = (e) => {
      mouseX.set(e.clientX);
      mouseY.set(e.clientY);
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, [isCompactView, mouseX, mouseY]);
  useEffect(() => {
    let animationId;
    const animate = () => {
      setParticles(
        (prevParticles) => prevParticles.map((particle) => {
          const cursorXVal = cursorX.get();
          const cursorYVal = cursorY.get();
          const dx = cursorXVal - particle.x;
          const dy = cursorYVal - particle.y;
          const distance = Math.sqrt(dx * dx + dy * dy);
          let newVx = particle.vx;
          let newVy = particle.vy;
          if (!isCompactView && distance < 200) {
            const force = (200 - distance) / 200;
            newVx += dx / distance * force * 0.5;
            newVy += dy / distance * force * 0.5;
          }
          newVx *= 0.98;
          newVy *= 0.98;
          newVx += (Math.random() - 0.5) * 0.1;
          newVy += (Math.random() - 0.5) * 0.1;
          let newX = particle.x + newVx;
          let newY = particle.y + newVy;
          if (newX < 0) newX = window.innerWidth;
          if (newX > window.innerWidth) newX = 0;
          if (newY < 0) newY = window.innerHeight;
          if (newY > window.innerHeight) newY = 0;
          return {
            ...particle,
            x: newX,
            y: newY,
            vx: newVx,
            vy: newVy
          };
        })
      );
      animationId = requestAnimationFrame(animate);
    };
    animate();
    return () => cancelAnimationFrame(animationId);
  }, [cursorX, cursorY, isCompactView]);
  return /* @__PURE__ */ jsxs("div", { ref: containerRef, className: "fixed inset-0 pointer-events-none overflow-hidden z-0", children: [
    !isCompactView && /* @__PURE__ */ jsxs(Fragment, { children: [
      /* @__PURE__ */ jsx(
        motion.div,
        {
          className: "absolute w-96 h-96 rounded-full",
          style: {
            x: cursorX,
            y: cursorY,
            translateX: "-50%",
            translateY: "-50%",
            background: "radial-gradient(circle, hsl(var(--primary) / 0.15) 0%, transparent 70%)"
          }
        }
      ),
      /* @__PURE__ */ jsx(
        motion.div,
        {
          className: "absolute w-64 h-64 rounded-full",
          style: {
            x: cursorX,
            y: cursorY,
            translateX: "-50%",
            translateY: "-50%",
            background: "radial-gradient(circle, hsl(var(--secondary) / 0.1) 0%, transparent 60%)"
          }
        }
      )
    ] }),
    particles.map((particle) => /* @__PURE__ */ jsx(
      motion.div,
      {
        className: "absolute rounded-full bg-primary",
        style: {
          width: particle.size,
          height: particle.size,
          left: particle.x,
          top: particle.y,
          opacity: particle.opacity
        }
      },
      particle.id
    )),
    !isCompactView && /* @__PURE__ */ jsxs("svg", { className: "absolute inset-0 w-full h-full", children: [
      /* @__PURE__ */ jsx("defs", { children: /* @__PURE__ */ jsxs("radialGradient", { id: "cursorGradient", children: [
        /* @__PURE__ */ jsx(motion.stop, { offset: "0%", stopColor: "hsl(var(--primary))", stopOpacity: "0.3" }),
        /* @__PURE__ */ jsx(motion.stop, { offset: "100%", stopColor: "hsl(var(--primary))", stopOpacity: "0" })
      ] }) }),
      Array.from({ length: 20 }).map((_, i) => /* @__PURE__ */ jsx(
        motion.line,
        {
          x1: "0",
          x2: "100%",
          y1: `${(i + 1) * 5}%`,
          y2: `${(i + 1) * 5}%`,
          stroke: "hsl(var(--primary) / 0.05)",
          strokeWidth: "1"
        },
        `h-${i}`
      )),
      Array.from({ length: 30 }).map((_, i) => /* @__PURE__ */ jsx(
        motion.line,
        {
          x1: `${(i + 1) * 3.33}%`,
          x2: `${(i + 1) * 3.33}%`,
          y1: "0",
          y2: "100%",
          stroke: "hsl(var(--primary) / 0.05)",
          strokeWidth: "1"
        },
        `v-${i}`
      ))
    ] })
  ] });
}
const Index = () => {
  return /* @__PURE__ */ jsxs("div", { className: "min-h-screen bg-background relative", children: [
    /* @__PURE__ */ jsx(CursorGlow, {}),
    /* @__PURE__ */ jsx(Header, {}),
    /* @__PURE__ */ jsxs("main", { className: "relative z-10", children: [
      /* @__PURE__ */ jsx(Hero, {}),
      /* @__PURE__ */ jsx(About, {}),
      /* @__PURE__ */ jsx(Startups, {}),
      /* @__PURE__ */ jsx(Projects, {}),
      /* @__PURE__ */ jsx(Robots, {}),
      /* @__PURE__ */ jsx(Achievements, {}),
      /* @__PURE__ */ jsx(Credentials, {}),
      /* @__PURE__ */ jsx(Contact, {})
    ] }),
    /* @__PURE__ */ jsx(Footer, {})
  ] });
};
const NotFound = () => {
  const location = useLocation();
  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);
  return /* @__PURE__ */ jsx("div", { className: "flex min-h-screen items-center justify-center bg-muted", children: /* @__PURE__ */ jsxs("div", { className: "text-center", children: [
    /* @__PURE__ */ jsx("h1", { className: "mb-4 text-4xl font-bold", children: "404" }),
    /* @__PURE__ */ jsx("p", { className: "mb-4 text-xl text-muted-foreground", children: "Oops! Page not found" }),
    /* @__PURE__ */ jsx("a", { href: "/", className: "text-primary underline hover:text-primary/90", children: "Return to Home" })
  ] }) });
};
const queryClient = new QueryClient();
const AppRoutes = () => /* @__PURE__ */ jsxs(Routes, { children: [
  /* @__PURE__ */ jsx(Route, { path: "/", element: /* @__PURE__ */ jsx(Index, {}) }),
  /* @__PURE__ */ jsx(Route, { path: "*", element: /* @__PURE__ */ jsx(NotFound, {}) })
] });
const AppForPrerender = ({ url }) => /* @__PURE__ */ jsx(QueryClientProvider, { client: queryClient, children: /* @__PURE__ */ jsxs(TooltipProvider, { children: [
  /* @__PURE__ */ jsx(Toaster$1, {}),
  /* @__PURE__ */ jsx(Toaster, {}),
  /* @__PURE__ */ jsx(StaticRouter, { location: url, children: /* @__PURE__ */ jsx(AppRoutes, {}) })
] }) });
function render(url) {
  const html = renderToString(/* @__PURE__ */ jsx(AppForPrerender, { url }));
  return { html };
}
export {
  render
};
