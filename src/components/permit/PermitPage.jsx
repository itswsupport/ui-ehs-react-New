"use client";

import { useCallback, useEffect, useState } from "react";
import { useParams, useRouter } from "next/navigation";
import PageTitle from "@/components/ui/common/PageTitle";
import { ActionButton, ButtonRow } from "@/components/ui/common/form";
import { decodeId } from "@/lib/permit";
import { getPermitDetails, getPermitHistory } from "@/services/permitService";
import {
  ChecklistSection,
  DeclarationSection,
  DocumentSection,
  HistorySection,
  NotesSection,
  PrecautionSection,
  WorkmenSection,
  WorkSection,
} from "./PermitSections";

/**
 * Loads the permit named in the URL and frames it: coloured title bar, Back, white card.
 * children({ id, permit, history, reload, goBack }) draws the inside of the card.
 */
export function PermitPage({ backTo, color, children }) {
  const router = useRouter();
  const { id: segment } = useParams();
  const id = decodeId(segment);
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const [details, history] = await Promise.all([getPermitDetails(id), getPermitHistory(id)]);
    if (!details?.response) throw new Error(details?.message);
    return { permit: details.response, history: history?.response || [] };
  }, [id]);

  useEffect(() => {
    if (!id) return undefined;
    let active = true;
    load()
      .then((next) => active && setData(next))
      .catch(() => active && setError("Failed to load work permit details."));
    return () => {
      active = false;
    };
  }, [id, load]);

  const goBack = () => router.push(backTo);
  const reload = async () => setData(await load());
  const problem = id ? error : "This work permit link is not valid.";

  return (
    <div className="p-3 sm:p-6 print:p-0">
      <PageTitle title="Work Permit Details" barColor={color} onBack={goBack} />
      <div className="rounded-b border border-t-0 border-gray-200 bg-white shadow-sm">
        {data && !problem ? (
          children({ id, ...data, reload, goBack })
        ) : (
          <p className={`p-6 text-sm ${problem ? "text-red-600" : "text-gray-500"}`}>
            {problem || "Loading work permit…"}
          </p>
        )}
      </div>
    </div>
  );
}

/** Everything on the permit, read-only. `workmen` replaces the plain workmen table. */
export function PermitBody({ permit, history, status, signedOn, workmen, declarationExtra }) {
  return (
    <>
      <DocumentSection />
      <WorkSection permit={permit} status={status} />
      <ChecklistSection />
      <PrecautionSection permit={permit} />
      <NotesSection />
      {workmen || <WorkmenSection workmen={permit.workMenModel || []} />}
      <DeclarationSection permit={permit} signedOn={signedOn}>
        {declarationExtra}
      </DeclarationSection>
      <HistorySection history={history} />
    </>
  );
}

/** A permit that can only be read and printed. */
export function ReadOnlyPermit({ backTo, color, status, signedOn }) {
  return (
    <PermitPage backTo={backTo} color={color}>
      {({ permit, history, goBack }) => (
        <>
          <PermitBody permit={permit} history={history} status={status} signedOn={signedOn} />
          <ButtonRow>
            <ActionButton onClick={() => window.print()}>Print</ActionButton>
            <ActionButton variant="danger" onClick={goBack}>
              Cancel
            </ActionButton>
          </ButtonRow>
        </>
      )}
    </PermitPage>
  );
}
