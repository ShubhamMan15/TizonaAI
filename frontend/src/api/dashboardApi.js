import axios from "axios";

const baseUrl = "http://127.0.0.1:8000/api";

export async function getDashboardData() {
    const statsResponse = await axios.get(
        baseUrl + "/dashboard/stats"
    );

    const topResponse = await axios.get(
        baseUrl + "/dashboard/top-iocs"
    );

    const summaryResponse = await axios.get(
        baseUrl + "/dashboard/threat-summary"
    );

    const recentResponse = await axios.get(
        baseUrl + "/dashboard/recent-investigations"
    );

    return {
        stats: statsResponse.data,
        topIocs: topResponse.data["top_iocs"] || [],
        threatSummary: summaryResponse.data["ioc_type_distribution"] || {},
        recentInvestigations:
            recentResponse.data["recent_investigations"] || []
    };
}
