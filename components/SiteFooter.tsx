import { SITE } from "@/lib/site";
import LayoutStateDemo from "./LayoutStateDemo";


const deployedCommit = process.env.VERCEL_GIT_COMMIT_SHA?.slice(0, 7) ?? "lokalnie";

export default function SiteFooter() {
    return (
        <footer id="main-footer">
            <p>
                © 2026 {SITE.name} · {SITE.author}
            </p>
            <p>{SITE.course}</p>
            <p className="deployment-version">Wersja: Lab 10 · commit {deployedCommit}</p>
            <LayoutStateDemo />
        </footer>
    );
}
