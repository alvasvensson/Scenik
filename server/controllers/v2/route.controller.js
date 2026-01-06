const axios = require("axios");

exports.getRoute = async (req, res) => {
  try {
    const { profile, points } = req.body;

    // Validate input
    if (!profile) {
      return res.status(400).json({ message: "Missing routing profile (foot, bike)" });
    }

    if (!Array.isArray(points) || points.length < 2) {
      return res.status(400).json({
        message: "You must provide at least two points: [{lat, lon}, {lat, lon}, ...]"
      });
    }

    // Convert [{lat, lon}] → GraphHopper ?point=x,y&point=a,b
    const pointParams = points
      .map(p => `point=${encodeURIComponent(`${p.lat},${p.lon}`)}`)
      .join("&");

    // Build final URL
    const url = `http://localhost:8989/route?profile=${profile}&${pointParams}&points_encoded=false`;

    // Call GraphHopper
    const response = await axios.get(url);

    res.json(response.data);
  } catch (error) {
    console.error(error);

    if (error.response) {
      const dataStr = JSON.stringify(error.response.data).toLowerCase();

      const isOutOfBounds =
        dataStr.includes("cannot find point") ||
        dataStr.includes("point not found")

      if (isOutOfBounds) {
        return res.status(400).json({
          message: "One or more route points are outside Sweden."
        });
      }

      return res.status(500).json({
        message: "GraphHopper error",
        details: error.response.data
      });
    }
    res.status(500).json({ message: "Server error" });
  }
};
