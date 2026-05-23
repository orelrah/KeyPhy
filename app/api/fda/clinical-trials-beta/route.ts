import { NextResponse } from "next/server";

import { fetchClinicalTrialsGovBetaPayloads } from "@/services/fda/clinicaltrials-gov-beta";

export async function GET() {
  try {
    const payloads = await fetchClinicalTrialsGovBetaPayloads();
    return NextResponse.json(payloads);
  } catch (error) {
    return NextResponse.json(
      {
        error: error instanceof Error ? error.message : "Unable to load the ClinicalTrials.gov beta path.",
      },
      { status: 502 },
    );
  }
}