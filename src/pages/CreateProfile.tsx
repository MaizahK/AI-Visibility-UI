import { useState } from "react";
import type { FormEvent, KeyboardEvent } from "react";
import { useNavigate } from "react-router-dom";
import { api, ApiError } from "../services/api";
import { Card } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { Spinner } from "../components/ui/Spinner";

interface FieldErrors {
  [key: string]: string[];
}

export function CreateProfile() {
  const navigate = useNavigate();
  const [name, setName] = useState("");
  const [domain, setDomain] = useState("");
  const [industry, setIndustry] = useState("");
  const [description, setDescription] = useState("");
  const [competitors, setCompetitors] = useState<string[]>([]);
  const [competitorDraft, setCompetitorDraft] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [fieldErrors, setFieldErrors] = useState<FieldErrors>({});
  const [formError, setFormError] = useState<string | null>(null);

  const addCompetitor = () => {
    const value = competitorDraft.trim();
    if (value && !competitors.includes(value)) {
      setCompetitors([...competitors, value]);
    }
    setCompetitorDraft("");
  };

  const handleCompetitorKeyDown = (e: KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter" || e.key === ",") {
      e.preventDefault();
      addCompetitor();
    }
  };

  const removeCompetitor = (value: string) => {
    setCompetitors(competitors.filter((c) => c !== value));
  };

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setFormError(null);
    setFieldErrors({});

    if (!name.trim() || !domain.trim() || !industry.trim()) {
      setFieldErrors({
        ...(name.trim() ? {} : { name: ["Name is required."] }),
        ...(domain.trim() ? {} : { domain: ["Domain is required."] }),
        ...(industry.trim() ? {} : { industry: ["Industry is required."] }),
      });
      return;
    }

    setSubmitting(true);
    try {
      const profile = await api.createProfile({
        name: name.trim(),
        domain: domain.trim(),
        industry: industry.trim(),
        description: description.trim(),
        competitors,
      });
      navigate(`/profiles/${profile.profile_uuid}`);
    } catch (err) {
      if (err instanceof ApiError && err.code === "validation_error") {
        setFieldErrors(err.details as FieldErrors);
      } else if (err instanceof ApiError) {
        setFormError(err.message);
      } else {
        setFormError("Something went wrong. Please try again.");
      }
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm focus:border-brand-500 focus:outline-none focus:ring-1 focus:ring-brand-500 dark:border-slate-700 dark:bg-slate-900";

  return (
    <div className="mx-auto max-w-2xl">
      <h1 className="mb-1 text-xl font-semibold">Create Business Profile</h1>
      <p className="mb-6 text-sm text-slate-500 dark:text-slate-400">
        This is the entry point for the AI visibility pipeline.
      </p>

      <Card className="p-6">
        <form onSubmit={handleSubmit} className="flex flex-col gap-5">
          {formError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/40 dark:text-red-300">
              {formError}
            </div>
          )}

          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <input className={inputClass} value={name} onChange={(e) => setName(e.target.value)} placeholder="Surfer SEO" />
            {fieldErrors.name && <p className="mt-1 text-xs text-red-600">{fieldErrors.name[0]}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Domain</label>
            <input className={inputClass} value={domain} onChange={(e) => setDomain(e.target.value)} placeholder="surferseo.com" />
            {fieldErrors.domain && <p className="mt-1 text-xs text-red-600">{fieldErrors.domain[0]}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Industry</label>
            <input className={inputClass} value={industry} onChange={(e) => setIndustry(e.target.value)} placeholder="SEO Software" />
            {fieldErrors.industry && <p className="mt-1 text-xs text-red-600">{fieldErrors.industry[0]}</p>}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Description</label>
            <textarea
              className={inputClass}
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="AI-powered SEO content optimization tool"
            />
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium">Competitors</label>
            <div className="mb-2 flex flex-wrap gap-1.5">
              {competitors.map((c) => (
                <span
                  key={c}
                  className="flex items-center gap-1 rounded-md bg-slate-100 px-2 py-1 text-xs text-slate-700 dark:bg-slate-800 dark:text-slate-200"
                >
                  {c}
                  <button type="button" onClick={() => removeCompetitor(c)} className="text-slate-400 hover:text-slate-700 dark:hover:text-slate-100">
                    ×
                  </button>
                </span>
              ))}
            </div>
            <input
              className={inputClass}
              value={competitorDraft}
              onChange={(e) => setCompetitorDraft(e.target.value)}
              onKeyDown={handleCompetitorKeyDown}
              onBlur={addCompetitor}
              placeholder="clearscope.io (press Enter to add)"
            />
          </div>

          <Button type="submit" disabled={submitting} className="self-start">
            {submitting && <Spinner className="h-4 w-4" />}
            {submitting ? "Creating..." : "Create Profile"}
          </Button>
        </form>
      </Card>
    </div>
  );
}
