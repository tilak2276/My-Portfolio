import "@testing-library/jest-dom";
import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeProvider } from "styled-components";
import { darkTheme } from "./utils/Themes";
import { formatCategory, getInitials } from "./utils/format";
import Contact from "./components/sections/Contact";
import StackCircuit from "./components/games/StackCircuit";
import CommandPalette from "./components/CommandPalette";
import IntroLoader from "./components/IntroLoader";
import { createHairLockGeometry } from "./components/canvas/BoyAvatar";

// Mock emailjs and R3F/drei so tests run cleanly in jsdom without WebGL/canvas
jest.mock("@emailjs/browser", () => ({
  __esModule: true,
  default: { sendForm: jest.fn() },
}));
jest.mock("@react-three/fiber", () => ({
  Canvas: () => null,
  useFrame: () => {},
}));
jest.mock("@react-three/drei", () => ({
  Float: ({ children }) => children,
  OrbitControls: () => null,
  RoundedBox: () => null,
}));

beforeAll(() => {
  if (!window.IntersectionObserver) {
    window.IntersectionObserver = class {
      observe() {}
      unobserve() {}
      disconnect() {}
    };
  }
});

const renderWithTheme = (ui) =>
  render(<ThemeProvider theme={darkTheme}>{ui}</ThemeProvider>);

describe("format helpers", () => {
  test("getInitials skips connector words and handles empty input", () => {
    expect(
      getInitials("Centurion University of Technology and Management")
    ).toBe("CU");
    expect(getInitials("")).toBe("?");
  });

  test("formatCategory capitalizes first letter", () => {
    expect(formatCategory("web app")).toBe("Web app");
    expect(formatCategory("")).toBe("");
  });
});

describe("Contact form", () => {
  const ORIGINAL_ENV = process.env;

  beforeEach(() => {
    process.env = { ...ORIGINAL_ENV };
    delete process.env.REACT_APP_EMAILJS_SERVICE_ID;
    delete process.env.REACT_APP_EMAILJS_TEMPLATE_ID;
    delete process.env.REACT_APP_EMAILJS_PUBLIC_KEY;
  });

  afterAll(() => {
    process.env = ORIGINAL_ENV;
  });

  test("rejects whitespace-only name or message", () => {
    renderWithTheme(<Contact />);
    fireEvent.change(screen.getByLabelText(/Full name/i), {
      target: { value: "   " },
    });
    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: "a@b.com" },
    });
    fireEvent.change(screen.getByLabelText(/Message/i), {
      target: { value: "   " },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send career inquiry/i }));

    expect(
      screen.getByText(/Please enter your name and message/i)
    ).toBeInTheDocument();
  });

  test("shows visitor-friendly message when EmailJS env vars are missing", () => {
    renderWithTheme(<Contact />);
    fireEvent.change(screen.getByLabelText(/Full name/i), {
      target: { value: "Maya Chen" },
    });
    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: "maya@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Message/i), {
      target: { value: "Hello!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send career inquiry/i }));

    const status = screen.getByRole("status");
    expect(status).toHaveTextContent(/temporarily unavailable/i);
    expect(status).not.toHaveTextContent(/REACT_APP_EMAILJS/i);
    expect(status).not.toHaveTextContent(/\.env/i);
  });

  test("rejects invalid email address with inline error", () => {
    renderWithTheme(<Contact />);
    fireEvent.change(screen.getByLabelText(/Full name/i), {
      target: { value: "Maya Chen" },
    });
    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: "not-an-email" },
    });
    fireEvent.change(screen.getByLabelText(/Message/i), {
      target: { value: "Hello!" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Send career inquiry/i }));

    expect(
      screen.getByText(/Please enter a valid email address\./i)
    ).toBeInTheDocument();
  });

  test("guards against duplicate submit while sending", () => {
    const emailjs = require("@emailjs/browser").default;
    emailjs.sendForm.mockImplementation(() => new Promise(() => {}));
    process.env.REACT_APP_EMAILJS_SERVICE_ID = "svc";
    process.env.REACT_APP_EMAILJS_TEMPLATE_ID = "tpl";
    process.env.REACT_APP_EMAILJS_PUBLIC_KEY = "key";

    renderWithTheme(<Contact />);
    fireEvent.change(screen.getByLabelText(/Full name/i), {
      target: { value: "Maya Chen" },
    });
    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: "maya@example.com" },
    });
    fireEvent.change(screen.getByLabelText(/Message/i), {
      target: { value: "Hello!" },
    });

    const form = screen.getByRole("button", { name: /Send career inquiry/i }).closest("form");
    fireEvent.submit(form);
    fireEvent.submit(form);

    expect(emailjs.sendForm).toHaveBeenCalledTimes(1);
  });
});

describe("StackCircuit", () => {
  test("verifies correct pipeline order and increments solved count", () => {
    renderWithTheme(<StackCircuit />);

    const verifyBtn = screen.getByRole("button", { name: /Verify pipeline/i });
    expect(verifyBtn).toBeDisabled();

    // Place in the correct MERN order: React UI -> Express API -> JWT middleware -> MongoDB
    fireEvent.click(screen.getByRole("button", { name: /React UI/i }));
    fireEvent.click(screen.getByRole("button", { name: /Express API/i }));
    fireEvent.click(screen.getByRole("button", { name: /JWT middleware/i }));
    fireEvent.click(screen.getByRole("button", { name: /MongoDB/i }));

    expect(verifyBtn).toBeEnabled();
    fireEvent.click(verifyBtn);

    expect(screen.getByRole("status")).toHaveTextContent(/Pipeline verified/i);
    expect(screen.getByText("1 / 3")).toBeInTheDocument();
  });

  test("reports mismatch when pipeline order is wrong", () => {
    renderWithTheme(<StackCircuit />);

    fireEvent.click(screen.getByRole("button", { name: /MongoDB/i }));
    fireEvent.click(screen.getByRole("button", { name: /Express API/i }));
    fireEvent.click(screen.getByRole("button", { name: /JWT middleware/i }));
    fireEvent.click(screen.getByRole("button", { name: /React UI/i }));
    fireEvent.click(screen.getByRole("button", { name: /Verify pipeline/i }));

    expect(screen.getByRole("status")).toHaveTextContent(/Sequence mismatch/i);
  });

  test("keeps later slots in place when removing an earlier block", () => {
    renderWithTheme(<StackCircuit />);

    fireEvent.click(screen.getByRole("button", { name: /React UI/i }));
    fireEvent.click(screen.getByRole("button", { name: /Express API/i }));
    // Remove slot 01 (React UI) — Express API should stay in slot 02
    fireEvent.click(screen.getByRole("button", { name: /01.*React UI/i }));
    expect(screen.getByRole("button", { name: /01.*Drop stage here/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /02.*Express API/i })).toBeInTheDocument();
    // Next pick fills slot 01
    fireEvent.click(screen.getByRole("button", { name: /MongoDB/i }));
    expect(screen.getByRole("button", { name: /01.*MongoDB/i })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /02.*Express API/i })).toBeInTheDocument();
  });
});

describe("CommandPalette", () => {
  test("searches projects beyond index 6 and closes on Escape", () => {
    const onClose = jest.fn();
    const onSelectProject = jest.fn();
    renderWithTheme(
      <CommandPalette
        open
        onClose={onClose}
        isDark
        onToggleTheme={() => {}}
        onSelectProject={onSelectProject}
      />
    );

    const input = screen.getByLabelText(/Search commands/i);
    fireEvent.change(input, { target: { value: "Face Recognition" } });

    expect(screen.getByRole("option", { name: /Face Recognition/i })).toBeInTheDocument();

    fireEvent.keyDown(window, { key: "Escape" });
    expect(onClose).toHaveBeenCalledTimes(1);
  });
});

describe("IntroLoader", () => {
  beforeEach(() => {
    window.sessionStorage.clear();
    document.body.style.overflow = "";
  });

  test("unlocks body scrolling when skipped", () => {
    renderWithTheme(<IntroLoader />);
    expect(document.body.style.overflow).toBe("hidden");

    fireEvent.click(screen.getByRole("button", { name: /Skip/i }));
    expect(document.body.style.overflow).toBe("");
  });
});

describe("createHairLockGeometry", () => {
  test("produces strictly finite vertex positions without NaN", () => {
    const geo = createHairLockGeometry(
      [
        [0, 0.5, 0],
        [0.1, 0.8, 0.2],
        [0.2, 0.6, 0.4],
      ],
      0.15,
      0.65
    );
    const pos = geo.getAttribute("position").array;
    expect(pos.length).toBeGreaterThan(0);
    expect(Array.from(pos).every(Number.isFinite)).toBe(true);
    geo.dispose();
  });
});
