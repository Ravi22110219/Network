# Data Guide: UN Comtrade Plus Trade Data

## Source
**UN Comtrade Plus: Trade Flow**
- **URL:** https://comtradeplus.un.org/TradeFlow
- **Accessed:** April 21, 2026
- **Data Year:** 2024 (Latest available)
- **Format:** CSV

## Dataset Information

### File Location
- **Production:** `/public/trade-data.csv`
- **Format:** Comma-Separated Values (CSV)
- **Encoding:** UTF-8
- **Size:** 6,456 trade relationships
- **Countries:** 200+ reporter and partner countries

### CSV Schema

#### Key Columns (Used by Application)

| Column | Type | Description | Example | Required |
|--------|------|-------------|---------|----------|
| **reporterISO** | String | Reporter country ISO 3-letter code | "CHN", "USA", "DEU" | ✅ Yes |
| **reporterDesc** | String | Reporter country name | "China", "United States", "Germany" | ✅ Yes |
| **partnerISO** | String | Partner country ISO 3-letter code | "USA", "JPN", "GBR" | ✅ Yes |
| **partnerDesc** | String | Partner country name | "United States", "Japan", "United Kingdom" | ✅ Yes |
| **flowCode** | String | Trade flow type | "X" (Export), "M" (Import) | ✅ Yes |
| **primaryValue** | Numeric | Trade value in USD | 12345678.90 | ✅ Yes |

#### Supplementary Columns

| Column | Type | Description |
|--------|------|-------------|
| typeCode | String | Transaction type code |
| freqCode | String | Frequency code (Annual: "A") |
| refYear | Integer | Reference year |
| refMonth | Integer | Reference month |
| period | String | Period identifier |
| reporterCode | Integer | Reporter numeric code |
| partnerCode | Integer | Partner numeric code |
| flowDesc | String | Flow description ("Export", "Import") |
| classificationCode | String | HS/HS+ classification |
| cmdCode | String | Commodity code |
| cmdDesc | String | Commodity description |
| qty | Numeric | Quantity in specified unit |
| qtyUnitCode | String | Quantity unit code |
| netWgt | Numeric | Net weight in kg |
| grossWgt | Numeric | Gross weight in kg |
| cifvalue | Numeric | Cost, Insurance, Freight value |
| fobvalue | Numeric | Free on Board value |

### Data Processing Pipeline

#### 1. **CSV Parsing**
- Client-side parsing using PapaParse
- Parse time: <500ms for 6,456 rows
- Validation: Required fields checked
- Error handling: Invalid rows logged and skipped

#### 2. **Graph Construction**
Each trade record creates:
- **Node (Reporter & Partner):** If not exists
- **Edge (Flow):** Directed edge from reporter to partner
  - Weight = `primaryValue` (USD)
  - Direction: Export = outgoing, Import = incoming

#### 3. **Aggregation**
- Multiple records for same reporter-partner pair are **summed**
- Duplicate routes consolidated
- Final graph: Directed, weighted, multi-node

#### 4. **Metrics Computation**
- **Node Centrality:** In-degree, out-degree, PageRank, betweenness
- **Edge Weights:** Normalized to [0, 1] for visualization
- **Graph Metrics:** Density, reachability, connected components

### Data Validation Rules

| Rule | Validation | Action if Invalid |
|------|-----------|------------------|
| ISO Codes | Must be 3-letter ISO 3166-1 | Skip row |
| Trade Value | Must be > 0 or numeric | Use default or skip |
| Flow Code | Must be "X" or "M" | Skip row |
| Reporter/Partner | Must have both ISO and description | Skip row |

### Geospatial Mapping

Countries are mapped to geographic coordinates using:
- **ISO 3-letter code** lookup
- **Country centroids** (latitude, longitude)
- **Region classification** (Africa, Americas, Asia, Europe, Oceania)

#### Example Mapping
- **ISO:** CHN → **Latitude:** 35.8617, **Longitude:** 104.1954, **Region:** Asia
- **ISO:** USA → **Latitude:** 37.0902, **Longitude:** -95.7129, **Region:** Americas
- **ISO:** DEU → **Latitude:** 51.1657, **Longitude:** 10.4515, **Region:** Europe

### Trade Flow Types

| Code | Description | Direction | Example |
|------|-------------|-----------|---------|
| X | Export | Outgoing | China exports to USA |
| M | Import | Incoming | USA imports from China |

### Commodity Classification

- **HS Code:** 4-6 digit Harmonized System commodity classification
- **Categories:** All commodities included
- **Aggregation:** Commodities are aggregated in this application (not itemized)

### Limitations & Assumptions

1. **Data Representation:** 
   - Each edge represents aggregate bilateral trade relationship
   - Multiple flows per country-pair are summed
   - No commodity-level breakdown in network visualization

2. **Geographic Assignment:**
   - Countries mapped to single centroid coordinate
   - Actual trade flows distributed across ports/borders
   - Map visualization is approximation for global view

3. **Temporal:**
   - Snapshot for reference year 2024
   - No historical trends in current dataset
   - Flow timing not represented

4. **Completeness:**
   - Based on reported statistics to UN Comtrade
   - Some unreported/informal trade not captured
   - Countries vary in reporting timeliness

### Data Quality Notes

- **Source:** Official UN statistics aggregated from national customs declarations
- **Validation:** UN Comtrade quality control processes applied
- **Revisions:** Data may be revised by reporters after initial submission
- **Access Date:** April 21, 2026

### How to Load Custom Data

Users can upload their own CSV with the same schema:

#### Required Columns
```
reporterISO, reporterDesc, partnerISO, partnerDesc, flowCode, primaryValue
```

#### Optional Columns
- reporterCode, partnerCode
- flowDesc, qty, netWgt, grossWgt
- civalue, fobvalue

#### Example Row
```csv
"CHN","China","USA","United States","X","12345678.90"
```

### Calculations Based on This Data

#### 1. Trade Statistics
- Total exports/imports per country
- Top exporters by volume
- Bilateral trade values

#### 2. Network Metrics
- **Degree:** Number of trade partners
  - In-degree = countries exporting to this country
  - Out-degree = countries this country exports to
  
- **PageRank:** Importance weighted by partner importance
  - Values: 0 to ~0.1 (higher = more important)
  - Used to rank hubs
  
- **Betweenness:** How often a country lies on shortest paths
  - Values: 0 to 1 (higher = critical for connectivity)
  
- **Reachability:** Proportion of reachable pairs
  - Values: 0 to 1 (1.0 = fully connected)

#### 3. Resilience Analysis
- Impact of removing a country:
  - Connectivity loss %
  - Affected countries count
  - Network fragmentation

### API Integration (Future Enhancement)

To integrate with live UN Comtrade API:
```javascript
const API = "https://comtradeplus.un.org/TradeFlow";
// Fetch latest year data
// Apply same parsing and validation
```

### Data Export Options

The application allows exporting:
1. **Node Metrics CSV** - Countries with computed centrality scores
2. **Edge CSV** - Trade relationships with computed weights
3. **PNG Snapshots** - Graph and map visualizations

### References

- UN Comtrade Plus: https://comtradeplus.un.org/TradeFlow
- HS Classification: https://unstats.un.org/unsd/tradekb/Knowledgebase/HS
- ISO 3166-1: https://en.wikipedia.org/wiki/ISO_3166-1_alpha-3

### Citation (Chicago Author-Date)

United Nations. n.d. UN Comtrade Plus: Trade Flow. Accessed April 21, 2026. https://comtradeplus.un.org/TradeFlow

### Questions?

Refer to the **Data Source** citation in the Overview section of the application for the latest information.
