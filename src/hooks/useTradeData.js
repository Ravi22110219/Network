import { useCallback, useEffect, useMemo, useState } from "react";
import Papa from "papaparse";
import { dataSourceConfig } from "../config/project";
import { demoTradeRows } from "../data/demoTradeRows";
import { parseTradeRows } from "../utils/graph";

const parseCsvText = (text, sourceName) =>
  new Promise((resolve, reject) => {
    Papa.parse(text, {
      header: true,
      skipEmptyLines: "greedy",
      complete: (results) => {
        try {
          resolve(
            parseTradeRows(results.data, {
              metadata: {
                sourceName,
              },
            }),
          );
        } catch (error) {
          reject(error);
        }
      },
      error: (error) => reject(error),
    });
  });

export const useTradeData = () => {
  const [graph, setGraph] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [sourceLabel, setSourceLabel] = useState("Provided CSV dataset");

  const loadFromText = useCallback(async (text, sourceName) => {
    setLoading(true);
    setError("");

    try {
      const parsedGraph = await parseCsvText(text, sourceName);
      setGraph(parsedGraph);
      setSourceLabel(sourceName);
    } catch (loadError) {
      setError(loadError.message || "Unable to parse the CSV dataset.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadDefaultCsv = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(dataSourceConfig.defaultCsvPath);
      if (!response.ok) {
        throw new Error("Default CSV was not found. Switch to demo mode or upload a file.");
      }

      const text = await response.text();
      await loadFromText(text, "Provided trade dataset");
    } catch (loadError) {
      setError(loadError.message || "Unable to load the default CSV.");
      setLoading(false);
    }
  }, [loadFromText]);

  const loadDemoData = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const demoGraph = parseTradeRows(demoTradeRows, {
        metadata: {
          sourceName: "Demo dataset",
          isDemo: true,
        },
      });
      setGraph(demoGraph);
      setSourceLabel("Demo dataset");
    } catch (loadError) {
      setError(loadError.message || "Unable to load demo data.");
    } finally {
      setLoading(false);
    }
  }, []);

  const loadUploadedFile = useCallback(
    async (file) => {
      if (!file) return;
      const text = await file.text();
      await loadFromText(text, file.name);
    },
    [loadFromText],
  );

  useEffect(() => {
    loadDefaultCsv();
  }, [loadDefaultCsv]);

  return useMemo(
    () => ({
      graph,
      loading,
      error,
      sourceLabel,
      loadDemoData,
      loadUploadedFile,
      reloadDefault: loadDefaultCsv,
    }),
    [error, graph, loadDefaultCsv, loadDemoData, loadUploadedFile, loading, sourceLabel],
  );
};
