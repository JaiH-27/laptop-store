import { render, screen } from "@testing-library/react";
import Navbar from "@/components/Navbar";

jest.mock("next/navigation", () => ({ usePathname: () => "/products" }));

describe("Navbar", () => {
  test("has links to every page", () => {
    render(<Navbar />);
    expect(screen.getByRole("link", { name: "Home" })).toHaveAttribute("href", "/");
    expect(screen.getByRole("link", { name: "Products" })).toHaveAttribute("href", "/products");
    expect(screen.getByRole("link", { name: "Add Product" })).toHaveAttribute("href", "/products/add");
    expect(screen.getByRole("link", { name: "Admin" })).toHaveAttribute("href", "/admin");
  });

  test("highlights the current page", () => {
    render(<Navbar />);
    expect(screen.getByRole("link", { name: "Products" })).toHaveClass("text-blue-400");
    expect(screen.getByRole("link", { name: "Home" })).not.toHaveClass("text-blue-400");
  });
});
