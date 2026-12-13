import ResetForm from "../components/moleculs/ResetForm";

export const dynamic = "force-dynamic";
export const metadata = {
  title: "Password baru – Little Blueming",
  // Token ada di alamat halaman: jangan diindeks dan jangan dikirim sebagai referrer.
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function ResetPasswordPage({ searchParams }) {
  const sp = await searchParams;
  const token = typeof sp?.token === "string" ? sp.token : "";
  return <ResetForm token={token} />;
}
