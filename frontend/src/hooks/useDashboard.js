import { useCallback, useEffect, useState } from "react";
import { getDashboardData } from "../api/dashboardApi";

export function useDashboard() {
    const [stats, setStats] = useState(null);
    const [topIocs, setTopIocs] = useState([]);
    const [threatSummary, setThreatSummary] = useState({});
    const [recentInvestigations, setRecentInvestigations] = useState([]);
    const [lastUpdated, setLastUpdated] = useState("");

    const loadDashboard = useCallback(async () => {
        try {
            const data = await getDashboardData();

            setStats(data.stats);
            setTopIocs(data.topIocs);
            setThreatSummary(data.threatSummary);
            setRecentInvestigations(data.recentInvestigations);
            setLastUpdated(new Date().toLocaleTimeString());
        } catch (error) {
            console.error("Dashboard Error:", error);
        }
    }, []);

    useEffect(() => {
        loadDashboard();

        const interval = setInterval(() => {
            loadDashboard();
        }, 30000);

        return () => clearInterval(interval);
    }, [loadDashboard]);

    return {
        stats,
        topIocs,
        threatSummary,
        recentInvestigations,
        lastUpdated,
        loadDashboard
    };
}
