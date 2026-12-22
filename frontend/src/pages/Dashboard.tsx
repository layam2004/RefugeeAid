import React, { useState, useEffect } from "react";
import { Link, Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useGeolocation } from "../hooks/useGeolocation";
import { useLanguage } from "../context/LanguageContext";
import { emergencyAPI, resourceAPI } from "../services/api";
import type { Emergency, Resource } from "../types";
import Navbar from "../components/Navbar";
import SosButton from "../components/SosButton";
import SupplyAndHealthWidget from "../components/SupplyAndHealthWidget";

const SERVICE_IMAGES: Record<string, string> = {
  safety: "/images/safety.jpg",
  supplies: "/supply.jpeg",
  education: "/images/education.jpg",
  meals: "/images/meals.jpg",
};

const SERVICE_KEYS = ["safety", "supplies", "education", "meals"] as const;

const Dashboard: React.FC = () => {
  const { user } = useAuth();
  const { t, tRaw } = useLanguage();
  const {
    getLocation,
    latitude,
    longitude,
    shortName,
    displayName,
    loading: locLoading,
  } = useGeolocation();
  const [emergencies, setEmergencies] = useState<Emergency[]>([]);
  const [resources, setResources] = useState<Resource[]>([]);
  const [locationShared, setLocationShared] = useState(false);
  const [locationFetching, setLocationFetching] = useState(false);

  const programs = tRaw<{ num: string; title: string; desc: string }[]>("home.programs") || [];

  useEffect(() => {
    if (user) {
      emergencyAPI
        .getAll()
        .then((r) => setEmergencies(r.data))
        .catch(() => {});
    }
    resourceAPI
      .getAll()
      .then((r) => setResources(r.data))
      .catch(() => {});
  }, [user]);

  // NGO / NGO Volunteer / Admin have their own dedicated dashboards — this
  // page (and its SOS button) is only for the Refugee/User role.
  if (user && user.role !== "user") {
    const home = user.role === "admin" ? "/admin" : user.role === "ngo" ? "/ngo" : "/volunteer";
    return <Navigate to={home} replace />;
  }

  const handleShareLocation = async () => {
    setLocationFetching(true);
    try {
      const pos = await getLocation();
      setLocationShared(true);
      const r = await resourceAPI.getNearby(pos.latitude, pos.longitude);
      setResources(r.data);
    } catch {
      /* ignore */
    } finally {
      setLocationFetching(false);
    }
  };

  const locationLabel =
    shortName ||
    displayName ||
    (latitude ? `${latitude.toFixed(4)}, ${longitude?.toFixed(4)}` : "Unknown");

  return (
    <div className="min-h-screen bg-cream">
      <Navbar />
      <SosButton />

      {/* ── Hero ── */}
      <div
        className="relative overflow-hidden"
        style={{
          backgroundImage: "url(/refugee-hero.jpeg)",
          backgroundSize: "cover",
          backgroundPosition: "center top",
          backgroundRepeat: "no-repeat",
          minHeight: "460px",
        }}
      >
        <div className="absolute inset-0 bg-black/65" />
        <div
          className="relative z-10 max-w-6xl mx-auto px-4 py-20 md:py-28 flex flex-col md:flex-row items-end md:items-center justify-between gap-8"
          style={{ minHeight: "460px" }}
        >
          <div className="text-white max-w-xl">
            <p className="text-xs uppercase tracking-widest text-red-300 mb-3 font-bold">
              {t("home.heroEyebrow")}
            </p>
            <h1 className="font-serif text-4xl md:text-5xl italic leading-tight text-white drop-shadow-lg">
              {t("home.heroQuote")}
            </h1>
            <p className="mt-4 text-gray-300 text-sm leading-relaxed">
              {t("home.heroDesc")}
            </p>
          </div>
          <div className="flex-shrink-0 flex flex-col gap-3">
            <Link
              to="/donate"
              className="block bg-primary hover:bg-primary-dark text-white px-8 py-4 text-center font-bold uppercase text-sm transition-colors shadow-lg"
            >
              {t("home.joinCampaign")}
              <br />
              <span className="text-xl">{t("home.donateNow")}</span>
            </Link>
            <Link
              to="/emergency"
              className="block bg-red-700 hover:bg-red-800 text-white px-8 py-3 text-center font-bold uppercase text-sm transition-colors shadow-lg"
            >
              {t("home.emergencyHelp")}
            </Link>
          </div>
        </div>
        <div className="absolute bottom-4 left-1/2 -translate-x-1/2 flex gap-2 z-10">
          <div className="w-3 h-3 rounded-full bg-primary" />
          <div className="w-3 h-3 rounded-full bg-gray-400/60" />
          <div className="w-3 h-3 rounded-full bg-gray-400/60" />
        </div>
      </div>

      {/* ── Location Banner ── */}
      {!locationShared ? (
        <div className="bg-primary text-white py-3 px-4 text-center">
          <p className="text-sm inline-block mr-4">
            📍 {t("dashboard.shareLocationPrompt")}
          </p>
          <button
            onClick={handleShareLocation}
            disabled={locLoading || locationFetching}
            className="bg-white text-primary px-4 py-1 text-xs font-bold uppercase hover:bg-cream transition-colors disabled:opacity-60"
          >
            {locLoading || locationFetching ? t("dashboard.detecting") : t("dashboard.shareLocationButton")}
          </button>
        </div>
      ) : (
        <div className="bg-green-700 text-white py-2 px-4 text-center text-sm">
          ✓ {t("dashboard.detectedLocationLabel")} <strong>{locationLabel}</strong> — {t("dashboard.showingNearest")}
        </div>
      )}

      <div className="max-w-6xl mx-auto px-4 py-8">
        {/* ── Service Cards ── */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {SERVICE_KEYS.map((key) => {
            const title = t(`home.serviceCards.${key}.title`);
            const desc = t(`home.serviceCards.${key}.desc`);
            return (
              <div key={key} className="card overflow-hidden group">
                <div className="h-36 overflow-hidden">
                  <img
                    src={SERVICE_IMAGES[key]}
                    alt={title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      (e.target as HTMLImageElement).src =
                        "https://via.placeholder.com/400x200?text=" + encodeURIComponent(title);
                    }}
                  />
                </div>
                <div className="p-4 bg-charcoal text-white">
                  <h3 className="font-serif text-lg font-bold mb-2">{title}</h3>
                  <p className="text-xs text-gray-300 leading-relaxed mb-3">
                    {desc}
                  </p>
                  <Link
                    to={`/details/${key}`}
                    className="inline-block bg-primary text-white text-xs px-3 py-1 uppercase font-bold hover:bg-primary-dark transition-colors"
                  >
                    {t("home.readMoreBtn")}
                  </Link>
                </div>
              </div>
            );
          })}
        </div>

        {/* AI/ML additions: monthly supply prediction + medical history upload */}
        {user && <SupplyAndHealthWidget />}

        {/* ── Mission + Projects ── */}
        <div className="grid md:grid-cols-2 gap-8 mb-8">
          <div>
            <h2 className="font-serif text-3xl font-bold text-charcoal mb-1">
              {t("home.ourMissionTitle")}
            </h2>
            <p className="font-serif text-2xl text-primary italic mb-4">
              {t("home.ourMissionTagline")}
            </p>
            <p className="text-sm text-gray-600 leading-relaxed mb-4">
              {t("home.missionPara1")}
            </p>
            <p className="text-xs text-gray-500 uppercase tracking-widest leading-relaxed mb-4">
              {t("home.missionPara2")}
            </p>
            <Link
              to="/about"
              className="text-primary text-sm font-bold hover:underline uppercase tracking-wide"
            >
              {t("home.readMoreLink")}
            </Link>
          </div>

          <div>
            <h2 className="font-serif text-3xl font-bold text-charcoal mb-4">
              {t("home.projectsTitle")}
            </h2>
            <div className="grid grid-cols-2 gap-3">
              {user
                ? emergencies.slice(0, 2).map((em) => (
                    <div key={em._id} className="card overflow-hidden">
                      <div
                        className={`h-24 flex items-center justify-center text-4xl ${em.priority === "HIGH" ? "bg-red-900" : "bg-yellow-700"}`}
                      >
                        🚨
                      </div>
                      <div className="p-2">
                        <p className="text-xs text-gray-600 line-clamp-2">
                          {em.message}
                        </p>
                        <span
                          className={`inline-block mt-1 px-2 py-0.5 text-xs font-bold ${em.priority === "HIGH" ? "bg-red-100 text-red-800" : "bg-yellow-100 text-yellow-800"}`}
                        >
                          {em.priority}
                        </span>
                      </div>
                    </div>
                  ))
                : resources.slice(0, 2).map((r) => (
                    <div key={r._id} className="card overflow-hidden">
                      <div className="h-24 bg-gray-600 flex items-center justify-center text-4xl">
                        {r.type === "hospital"
                          ? "🏥"
                          : r.type === "shelter"
                            ? "🏠"
                            : r.type === "food"
                              ? "🍽️"
                              : "🤝"}
                      </div>
                      <div className="p-2">
                        <p className="text-xs font-bold text-charcoal">
                          {r.name}
                        </p>
                        <p className="text-xs text-gray-500">{r.address}</p>
                      </div>
                    </div>
                  ))}
            </div>
            <Link
              to="/resources"
              className="text-primary text-sm hover:underline block mt-3"
            >
              {t("home.viewMore")}
            </Link>
          </div>
        </div>

        {/* ── Quick Actions ── */}
        {user ? (
          <div className="card p-6 mb-8 bg-primary text-white">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
              <Link to="/chat" className="hover:opacity-80 transition-opacity">
                <div className="text-3xl mb-2">💬</div>
                <div className="text-xs uppercase tracking-wider font-bold">
                  {t("home.aiChatSupport")}
                </div>
              </Link>
              <Link
                to="/emergency"
                className="hover:opacity-80 transition-opacity"
              >
                <div className="text-3xl mb-2">🚨</div>
                <div className="text-xs uppercase tracking-wider font-bold">
                  {t("home.emergencyAlert")}
                </div>
              </Link>
              <Link
                to="/resources"
                className="hover:opacity-80 transition-opacity"
              >
                <div className="text-3xl mb-2">🗺️</div>
                <div className="text-xs uppercase tracking-wider font-bold">
                  {t("dashboard.findResources")}
                </div>
              </Link>
              <button
                onClick={handleShareLocation}
                className="hover:opacity-80 transition-opacity"
              >
                <div className="text-3xl mb-2">📍</div>
                <div className="text-xs uppercase tracking-wider font-bold">
                  {locationShared
                    ? locationLabel.split(",")[0]
                    : t("dashboard.shareLocationButton")}
                </div>
              </button>
            </div>
          </div>
        ) : (
          <div className="card p-6 mb-8 bg-charcoal text-white text-center">
            <h3 className="font-serif text-2xl mb-2">
              {t("home.guestCtaTitle")}
            </h3>
            <p className="text-gray-300 text-sm mb-4">
              {t("home.guestCtaDesc")}
            </p>
            <div className="flex justify-center gap-4 flex-wrap">
              <Link
                to="/register"
                className="bg-primary text-white px-6 py-2 font-bold uppercase text-sm hover:bg-primary-dark"
              >
                {t("home.joinNowFree")}
              </Link>
              <Link
                to="/login"
                className="border border-white text-white px-6 py-2 font-bold uppercase text-sm hover:bg-white hover:text-charcoal transition-colors"
              >
                {t("nav.signIn")}
              </Link>
            </div>
          </div>
        )}

        {/* ── Programs ── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
          {programs.map((p) => (
            <div key={p.num} className="flex gap-3">
              <span className="text-primary font-serif text-2xl font-bold flex-shrink-0">
                {p.num}.
              </span>
              <div>
                <h4 className="font-bold text-charcoal text-sm uppercase tracking-wide">
                  {p.title}
                </h4>
                <p className="text-xs text-gray-500 mt-1 leading-relaxed">
                  {p.desc}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── Footer ── */}
      <footer className="bg-charcoal text-white py-6 px-4">
        <div className="max-w-6xl mx-auto flex flex-col md:flex-row items-center justify-between">
          <div>
            <span className="font-serif text-xl text-white">
              {t("brand.name")}
            </span>
            <p className="text-gray-400 text-xs mt-1">
              {t("brand.copyright")}
            </p>
          </div>
          <div className="flex gap-2 mt-4 md:mt-0 flex-wrap justify-center">
            <Link
              to="/about"
              className="text-xs text-gray-400 hover:text-white px-2"
            >
              {t("nav.about")}
            </Link>
            <Link
              to="/contact"
              className="text-xs text-gray-400 hover:text-white px-2"
            >
              {t("nav.contact")}
            </Link>
            <Link
              to="/donate"
              className="text-xs text-gray-400 hover:text-white px-2"
            >
              {t("nav.donate")}
            </Link>
            <Link
              to="/emergency"
              className="text-xs text-red-400 hover:text-red-300 px-2"
            >
              {t("nav.emergency")}
            </Link>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default Dashboard;
