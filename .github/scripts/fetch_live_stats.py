#!/usr/bin/env python3
"""
Fetch live UK economic and political stats for Did They Deliver.

Sources (all public, no API key):
  ONS CSV generator  - CPI, unemployment, GDP
  HM Land Registry   - UK House Price Index (average price)
  Bank of England    - official Bank Rate
  ONS bulletin       - long-term net migration (scraped, provisional)
  NHS England / Ofgem - no machine-readable feed; pinned from published releases

Writes data/live-stats.json, committed by GitHub Actions.

NOTE: the old api.ons.gov.uk v1 endpoints were retired and now 404.
This script uses the /generator?format=csv endpoints instead.
"""

import csv
import io
import json
import os
import re
import sys
from datetime import datetime, timezone
from urllib.error import HTTPError, URLError
from urllib.request import Request, urlopen

# Windows consoles default to cp1252 and choke on tick/cross glyphs.
try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

HEADERS = {
    "User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) DidTheyDeliver/1.1 "
                  "(+https://didtheydeliver.co.uk)"
}
ONS_CSV = "https://www.ons.gov.uk/generator?format=csv&uri="

# ---------------------------------------------------------------------------
# Generic fetch with rate-limit backoff. ONS throttles aggressively (429).
# ---------------------------------------------------------------------------

def fetch_url(url, timeout=40, tries=4):
    last = None
    for attempt in range(tries):
        try:
            req = Request(url, headers=HEADERS)
            with urlopen(req, timeout=timeout) as r:
                return r.read().decode("utf-8", errors="replace")
        except HTTPError as e:
            last = e
            if e.code == 429:
                import time
                time.sleep(6 * (attempt + 1))
                continue
            raise
        except URLError as e:
            last = e
            import time
            time.sleep(2 * (attempt + 1))
    raise last if last else RuntimeError("fetch failed: " + url)


# ---------------------------------------------------------------------------
# ONS timeseries via the CSV generator.
# Returns (value_float, period_str) for the last row with a numeric value.
# ---------------------------------------------------------------------------

def ons_series(uri):
    raw = fetch_url(ONS_CSV + uri)
    rows = list(csv.reader(io.StringIO(raw)))
    value, period = None, None
    for row in rows:
        if len(row) < 2:
            continue
        try:
            v = float(row[1].strip())
        except ValueError:
            continue
        period = row[0].strip().strip('"')
        value = v
    if value is None:
        raise ValueError(f"No numeric rows for {uri}")
    return value, period

def ons_month_label(period):
    """'2026 OCT' -> 'Oct 2026' for display."""
    m = re.match(r"(\d{4})\s+([A-Za-z]{3,})", period or "")
    if not m:
        return (period or "").title()
    year, mon = m.group(1), m.group(2)[:3].title()
    return f"{mon} {year}"


# ---------------------------------------------------------------------------
# Fetchers. Each returns the stats dict shape the frontend expects.
# ---------------------------------------------------------------------------

def fetch_cpi():
    """CPI annual rate, all items. ONS series D7G7 (MM23)."""
    value, period = ons_series("/economy/inflationandpriceindices/timeseries/d7g7/mm23")
    return {
        "value": round(value, 1),
        "display": f"{value:.1f}%",
        "period": ons_month_label(period),
        "label": "CPI Inflation",
        "color": "g" if value <= 3.0 else "a" if value <= 5.0 else "r",
        "source": "ONS D7G7 (MM23)",
    }


def fetch_unemployment():
    """Unemployment rate %. ONS series MGSX (LMS)."""
    value, period = ons_series(
        "/employmentandlabourmarket/peoplenotinwork/unemployment/timeseries/mgsx/lms"
    )
    return {
        "value": round(value, 1),
        "display": f"{value:.1f}%",
        "period": ons_month_label(period),
        "label": "Unemployment",
        "color": "g" if value < 4.5 else "a" if value < 6.0 else "r",
        "source": "ONS MGSX (LMS)",
    }


def fetch_gdp_growth():
    """GDP quarter-on-quarter %. ONS series IHYQ (QNA)."""
    value, period = ons_series(
        "/economy/grossdomesticproductgdp/timeseries/ihyq/qna"
    )
    m = re.match(r"(\d{4})\s*Q([1-4])", period or "")
    label = f"Q{m.group(2)} {m.group(1)}" if m else (period or "").title()
    return {
        "value": round(value, 1),
        "display": f"{'+' if value >= 0 else ''}{value:.1f}%",
        "period": label,
        "label": "GDP Growth (QoQ)",
        "color": "g" if value >= 0.3 else "a" if value >= 0 else "r",
        "source": "ONS IHYQ (QNA)",
    }


def fetch_house_prices():
    """UK average house price from HM Land Registry UKHPI linked-data CSV."""
    url = (
        "https://landregistry.data.gov.uk/app/ukhpi/download/new.csv"
        "?from=2024-01-01&to=2030-12-31"
        "&location=http%3A%2F%2Flandregistry.data.gov.uk%2Fid%2Fregion%2Funited-kingdom"
    )
    raw = fetch_url(url)
    rows = list(csv.reader(io.StringIO(raw)))
    best = None
    for row in rows:
        if len(row) < 7:
            continue
        if row[0].strip().strip('"') != "Y Deyrnas Unedig":  # "United Kingdom" (cy)
            # header / other regions
            if "K02000001" not in row:
                continue
        period = row[3].strip()
        try:
            price = int(round(float(row[6])))
        except (ValueError, IndexError):
            continue
        if best is None or period > best[0]:
            best = (period, price)
    if not best:
        raise ValueError("Could not parse UKHPI CSV")
    _, price = best
    k = price // 1000
    return {
        "value": price,
        "display": f"\u00a3{k}K",
        "period": period,
        "label": "Avg House Price",
        "color": "a",
        "source": "HM Land Registry UKHPI",
    }


def fetch_boe_rate():
    """Bank of England official Bank Rate. Series IUDBEDR (daily)."""
    url = (
        "https://www.bankofengland.co.uk/boeapps/database/_iadb-fromshowcolumns.asp"
        "?csv.x=yes&Datefrom=01/Jan/2024&Dateto=now"
        "&SeriesCodes=IUDBEDR&CSVF=TN&UsingCodes=Y"
    )
    raw = fetch_url(url)
    rows = list(csv.reader(io.StringIO(raw)))
    value, period = None, None
    for row in rows:
        if len(row) < 2:
            continue
        try:
            v = float(row[1].strip())
        except ValueError:
            continue
        value, period = v, row[0].strip()
    if value is None:
        raise ValueError("Could not parse BoE Bank Rate")
    return {
        "value": round(value, 2),
        "display": f"{value:.2f}%",
        "period": period,
        "label": "BoE Base Rate",
        "color": "a",
        "source": "Bank of England IUDBEDR",
    }


def fetch_net_migration():
    """Provisional long-term net migration, scraped from the latest ONS bulletin."""
    landing = fetch_url(
        "https://www.ons.gov.uk/peoplepopulationandcommunity/"
        "populationandmigration/internationalmigration"
    )
    slugs = re.findall(
        r'href="(/peoplepopulationandcommunity/populationandmigration/'
        r'internationalmigration/bulletins/[^"]*long[^"]*)"',
        landing,
    )
    # newest bulletin appears first on the landing page
    bulletin = None
    for slug in slugs:
        if "provisional" in slug or "yearending" in slug:
            bulletin = "https://www.ons.gov.uk" + slug
            break
    if not bulletin:
        raise ValueError("Could not find ONS migration bulletin")

    page = fetch_url(bulletin)
    text = re.sub(r"<[^>]+>", " ", page)
    text = re.sub(r"\s+", " ", text)

    m = re.search(
        r"stood at ([\d,]+) in year ending \(YE\) ([A-Z][a-z]+ \d{4})",
        text,
        re.IGNORECASE,
    )
    if m:
        mig = int(m.group(1).replace(",", ""))
        period = "YE " + m.group(2).title()
    else:
        # fallback: "provisionally estimated at X in YE Month YYYY"
        m2 = re.search(
            r"estimated at ([\d,]+) in YE ([A-Z][a-z]+ \d{4})", text, re.I
        )
        if not m2:
            raise ValueError("Could not parse net migration figure")
        mig = int(m2.group(1).replace(",", ""))
        period = "YE " + m2.group(2).title()

    return {
        "value": mig,
        "display": f"{mig:,}/yr",
        "period": period,
        "label": "Net Migration",
        "color": "r" if mig > 400000 else "a" if mig > 200000 else "g",
        "source": "ONS LTIM (provisional)",
    }


# --- NHS RTT and Ofgem cap have no stable machine-readable feed. ----------
# Pinned from the latest published release, with the release period shown so
# the site is never silently wrong. Update these when a new release lands.
PINNED = {
    # NHS England RTT: October 2026, released 10 Dec 2026
    "nhs_rtt": {
        "value": 7396728,
        "display": "7.40M",
        "period": "Oct 2026",
        "label": "NHS RTT Waiting",
        "color": "r",
        "source": "NHS England RTT",
    },
    # Ofgem price cap schedule (Direct Debit, typical household).
    "energy_cap_schedule": [
        ("2026-10-01", 1723, "Oct\u2013Dec 2026"),
        ("2027-01-01", 2166, "Jan\u2013Mar 2027"),
    ],
}


def fetch_nhs_rtt():
    # Try a scrape first; fall back to the pinned release.
    try:
        page = fetch_url(
            "https://www.england.nhs.uk/statistics/statistical-work-areas/"
            "rtt-waiting-times/"
        )
        m = re.search(
            r"([\d.]+)\s*million[^a-z]{0,40}(?:patients|treatments)[^a-z]{0,20}waiting",
            re.sub(r"<[^>]+>", " ", page),
            re.I,
        )
        if m:
            total = int(float(m.group(1)) * 1_000_000)
            return {
                "value": total,
                "display": f"{float(m.group(1)):.2f}M",
                "period": "Latest",
                "label": "NHS RTT Waiting",
                "color": "r",
                "source": "NHS England RTT",
            }
    except Exception:
        pass
    return dict(PINNED["nhs_rtt"])


def fetch_energy_cap():
    """Pick the cap level in force today from the published schedule."""
    today = datetime.now(timezone.utc).date().isoformat()
    chosen = PINNED["energy_cap_schedule"][0]
    for start, val, label in PINNED["energy_cap_schedule"]:
        if today >= start:
            chosen = (start, val, label)
    _, val, label = chosen
    return {
        "value": val,
        "display": f"\u00a3{val:,}/yr",
        "period": label,
        "label": "Energy Price Cap",
        "color": "r" if val > 2000 else "a",
        "source": "Ofgem",
    }


# ---------------------------------------------------------------------------
# Pledge tracker
# ---------------------------------------------------------------------------

def build_pledge_tracker(stats):
    """Pledges of the CURRENT government (Burnham, from 20 Jul 2026)."""
    pledges = []

    pledges.append({
        "pm": "burnham",
        "pledge": "Remove VAT from domestic electricity bills",
        "target": "Cut household electricity costs",
        "current": "Took effect 1 Oct 2026. ~\u00a345/yr typical; temporary, funded to March only",
        "status": "kept",
        "source": "HM Treasury / GOV.UK",
    })

    pledges.append({
        "pm": "burnham",
        "pledge": "End rough sleeping in England",
        "target": "Route off the streets by Christmas 2026",
        "current": "\u00a3442m package announced Aug 2026 \u2014 outcome pending",
        "status": "partial",
        "source": "GOV.UK",
    })

    pledges.append({
        "pm": "burnham",
        "pledge": "\u00a32 bus fare cap outside London",
        "target": "Capped single fares from Jan 2027",
        "current": "Announced; not yet in force",
        "status": "partial",
        "source": "DfT",
    })

    pledges.append({
        "pm": "burnham",
        "pledge": "Biggest council housebuilding programme since the war",
        "target": "Large-scale council home delivery",
        "current": "Committed in first speech; allocations only so far",
        "status": "partial",
        "source": "GOV.UK",
    })

    pledges.append({
        "pm": "burnham",
        "pledge": "Unfreeze the tax personal allowance",
        "target": "Unfreeze thresholds",
        "current": "U-turn before taking office \u2014 'difficult given the financial circumstances'",
        "status": "broken",
        "source": "The Independent",
    })

    if "energy_cap" in stats:
        cap = stats["energy_cap"]["value"]
        pledges.append({
            "pm": "burnham",
            "pledge": "Ease the cost of living",
            "target": "Lower household bills",
            "current": (
                f"Energy cap \u00a3{cap:,}/yr for "
                f"{stats['energy_cap'].get('period', 'now')}, "
                f"rising to \u00a32,166 in Jan 2027"
            ),
            "status": "broken" if cap > 2000 else "partial",
            "source": "Ofgem",
        })

    if "nhs_rtt" in stats:
        rtt_m = stats["nhs_rtt"]["value"] / 1_000_000
        pledges.append({
            "pm": "burnham",
            "pledge": "Cut NHS waiting lists",
            "target": "92% within 18 weeks by 2029",
            "current": f"{rtt_m:.2f}M pathways waiting ({stats['nhs_rtt'].get('period', '')})",
            "status": "partial" if rtt_m < 7.6 else "broken",
            "source": "NHS England RTT",
        })

    if "net_migration" in stats:
        mig = stats["net_migration"]["value"]
        pledges.append({
            "pm": "burnham",
            "pledge": "Control net migration",
            "target": "Keep migration falling from the 944,000 peak",
            "current": (
                f"{stats['net_migration']['display']} "
                f"({stats['net_migration']['period']}) \u2014 inherited trend, not a new policy"
            ),
            "status": "kept" if mig <= 300000 else "partial",
            "source": "ONS LTIM",
        })

    return pledges


# ---------------------------------------------------------------------------
# Main
# ---------------------------------------------------------------------------

def load_existing():
    try:
        with open("data/live-stats.json", "r", encoding="utf-8") as f:
            return json.load(f)
    except Exception:
        return {"stats": {}, "pledges": []}


def main():
    existing = load_existing()
    existing_stats = existing.get("stats", {})

    fetchers = {
        "cpi": fetch_cpi,
        "unemployment": fetch_unemployment,
        "house_prices": fetch_house_prices,
        "gdp_growth": fetch_gdp_growth,
        "boe_rate": fetch_boe_rate,
        "net_migration": fetch_net_migration,
        "nhs_rtt": fetch_nhs_rtt,
        "energy_cap": fetch_energy_cap,
    }

    stats = {}
    for key, fn in fetchers.items():
        print(f"Fetching {key}...", end=" ", flush=True)
        try:
            result = fn()
            result["stale"] = False
            stats[key] = result
            print(f"OK  {result['display']} ({result.get('period', '')})")
        except Exception as e:
            print(f"FAIL  {e}")
            if key in existing_stats:
                stats[key] = existing_stats[key]
                stats[key]["stale"] = True
                print(f"   kept previous: {existing_stats[key].get('display', '?')}")

    pledges = build_pledge_tracker(stats)

    now = datetime.now(timezone.utc)
    output = {
        "updated": now.strftime("%Y-%m-%dT%H:%M:%SZ"),
        "updated_readable": f"{now.day} {now.strftime('%B %Y')}",
        "stats": stats,
        "pledges": pledges,
    }

    os.makedirs("data", exist_ok=True)
    with open("data/live-stats.json", "w", encoding="utf-8") as f:
        json.dump(output, f, indent=2, ensure_ascii=False)

    stale = [k for k, v in stats.items() if v.get("stale")]
    print(f"\nWrote data/live-stats.json ({len(stats)} stats, {len(pledges)} pledges)")
    if stale:
        print(f"WARNING stale fallbacks used for: {', '.join(stale)}")


if __name__ == "__main__":
    main()
