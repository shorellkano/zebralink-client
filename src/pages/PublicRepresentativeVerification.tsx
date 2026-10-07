import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";

type VerificationResult = {
  verification_result: string;
  representative_name: string | null;
  representative_title: string | null;
  representative_photo_url: string | null;
  organization_name: string | null;
  organization_legal_name: string | null;
  organization_logo_url: string | null;
  organization_website: string | null;
  organization_verified: boolean;
  representative_active: boolean;
  representative_verified: boolean;
  verified_at: string | null;
};

export default function PublicRepresentativeVerification() {
  const { token } = useParams<{ token: string }>();

  const [result, setResult] = useState<VerificationResult | null>(null);
  const [loading, setLoading] = useState(true);
  const [invalid, setInvalid] = useState(false);

  useEffect(() => {
    const verifyRepresentative = async () => {
      if (!token) {
        setInvalid(true);
        setLoading(false);
        return;
      }

      setLoading(true);
      setInvalid(false);

      try {
        const { data, error } = await supabase.rpc(
          "enterprise_public_verify_representative" as never,
          {
            p_token: token,
          } as never
        );

        if (error) {
          console.error("Representative verification failed:", error);
          setInvalid(true);
          return;
        }

        const rows = data as unknown as VerificationResult[];

        if (!rows || rows.length === 0) {
          setInvalid(true);
          return;
        }

        setResult(rows[0]);
      } catch (error) {
        console.error(error);
        setInvalid(true);
      } finally {
        setLoading(false);
      }
    };

    verifyRepresentative();
  }, [token]);

  if (loading) {
    return (
      <main className="min-h-screen bg-[#07152f] text-white flex items-center justify-center px-6">
        <div className="text-center">
          <div className="mx-auto mb-5 h-12 w-12 rounded-full border-4 border-yellow-400 border-t-transparent animate-spin" />
          <h1 className="text-xl font-semibold">Verifying representative</h1>
          <p className="mt-2 text-slate-400">
            Checking this ZebraLink credential...
          </p>
        </div>
      </main>
    );
  }

  if (invalid || !result) {
    return (
      <main className="min-h-screen bg-[#07152f] text-white px-6 py-12">
        <div className="mx-auto max-w-xl">
          <div className="rounded-3xl border border-red-500/30 bg-[#10203f] p-8 text-center shadow-xl">
            <div className="mx-auto mb-5 flex h-16 w-16 items-center justify-center rounded-full bg-red-500/10 text-3xl text-red-400">
              !
            </div>

            <h1 className="text-3xl font-bold">Credential not recognised</h1>

            <p className="mt-4 leading-7 text-slate-300">
              ZebraLink could not verify this representative credential.
              The link may be invalid, revoked or no longer available.
            </p>

            <Link
              to="/"
              className="mt-8 inline-flex rounded-xl border border-yellow-400 px-5 py-3 font-semibold text-yellow-400"
            >
              Visit ZebraLink
            </Link>
          </div>
        </div>
      </main>
    );
  }

  const fullyVerified = result.verification_result === "verified";

  const inactive =
    result.verification_result === "inactive" ||
    result.representative_active === false;

  return (
    <main className="min-h-screen bg-[#07152f] text-white">
      <header className="border-b border-white/10">
        <div className="mx-auto flex max-w-3xl items-center justify-between px-6 py-5">
          <div>
            <div className="text-xl font-bold">ZebraLink</div>
            <div className="text-sm text-slate-400">
              Representative Verification
            </div>
          </div>

          <div className="rounded-full border border-white/15 px-3 py-1 text-xs text-slate-300">
            Live verification
          </div>
        </div>
      </header>

      <section className="mx-auto max-w-3xl px-6 py-10">
        <div
          className={`rounded-3xl border p-7 shadow-2xl ${
            fullyVerified
              ? "border-emerald-500/30 bg-[#10203f]"
              : inactive
              ? "border-red-500/30 bg-[#10203f]"
              : "border-yellow-400/30 bg-[#10203f]"
          }`}
        >
          <div className="text-center">
            <div
              className={`mx-auto flex h-20 w-20 items-center justify-center rounded-full text-4xl font-bold ${
                fullyVerified
                  ? "bg-emerald-500/10 text-emerald-400"
                  : inactive
                  ? "bg-red-500/10 text-red-400"
                  : "bg-yellow-400/10 text-yellow-400"
              }`}
            >
              {fullyVerified ? "✓" : inactive ? "!" : "?"}
            </div>

            <h1 className="mt-5 text-3xl font-bold">
              {fullyVerified
                ? "Verified Representative"
                : inactive
                ? "Representative Not Active"
                : "Verification Incomplete"}
            </h1>

            <p className="mt-3 text-slate-300">
              {fullyVerified
                ? "ZebraLink has confirmed this representative's current organisation status."
                : inactive
                ? "This person is not currently active as a representative of this organisation."
                : "ZebraLink cannot confirm all verification requirements for this representative."}
            </p>
          </div>

          <div className="my-8 border-t border-white/10" />

          <div className="flex flex-col items-center gap-5 sm:flex-row sm:items-start">
            {result.representative_photo_url ? (
              <img
                src={result.representative_photo_url}
                alt=""
                className="h-28 w-28 rounded-2xl object-cover"
              />
            ) : (
              <div className="flex h-28 w-28 items-center justify-center rounded-2xl bg-white/5 text-3xl font-bold text-slate-500">
                {result.representative_name?.charAt(0)?.toUpperCase() || "Z"}
              </div>
            )}

            <div className="text-center sm:text-left">
              {result.representative_name && (
                <h2 className="text-2xl font-bold">
                  {result.representative_name}
                </h2>
              )}

              {result.representative_title && (
                <p className="mt-1 text-lg text-slate-300">
                  {result.representative_title}
                </p>
              )}

              <p className="mt-4 font-semibold text-yellow-400">
                {result.organization_name ||
                  result.organization_legal_name ||
                  "Verified organisation"}
              </p>
            </div>
          </div>

          <div className="mt-8 grid gap-3">
            <StatusRow
              label="Organisation verified by ZebraLink"
              passed={result.organization_verified}
            />

            <StatusRow
              label="Representative currently active"
              passed={result.representative_active}
            />

            <StatusRow
              label="Representative verified by organisation"
              passed={result.representative_verified}
            />
          </div>

          {result.verified_at && (
            <p className="mt-6 text-center text-xs text-slate-500">
              Representative verification recorded{" "}
              {new Date(result.verified_at).toLocaleString()}
            </p>
          )}

          {result.organization_website && (
            <div className="mt-7 text-center">
              <a
                href={result.organization_website}
                target="_blank"
                rel="noreferrer"
                className="text-sm font-semibold text-yellow-400 hover:underline"
              >
                Visit organisation website
              </a>
            </div>
          )}
        </div>

        <div className="mt-6 rounded-2xl border border-white/10 bg-[#10203f] p-5">
          <h3 className="font-semibold text-white">
            Why ZebraLink verification matters
          </h3>

          <p className="mt-2 text-sm leading-6 text-slate-400">
            Physical ID cards can be copied, retained after employment or
            falsified. ZebraLink checks the representative against the
            organisation's current digital records at the time you verify them.
          </p>
        </div>

        <p className="mt-8 text-center text-xs text-slate-500">
          ZebraLink • Digital identity • Representative verification
        </p>
      </section>
    </main>
  );
}

function StatusRow({
  label,
  passed,
}: {
  label: string;
  passed: boolean;
}) {
  return (
     <div className="flex items-center justify-between rounded-xl border border-white/10 bg-[#091831] px-4 py-4">
      <span className="text-sm text-slate-300">{label}</span>

      <span
        className={`rounded-full px-3 py-1 text-xs font-semibold ${
          passed
            ? "bg-emerald-500/10 text-emerald-400"
            : "bg-red-500/10 text-red-400"
        }`}
      >
        {passed ? "Confirmed" : "Not confirmed"}
      </span>
    </div>
  );
}
