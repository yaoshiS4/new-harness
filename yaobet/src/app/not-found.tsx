/* Root 404 boundary: renders inside the root layout for any unmatched route or notFound() call. */

"use client";

import { useRouter } from "next/navigation";
import { Button } from "@/ui";

export default function NotFound() {
  const router = useRouter();

  return (
    <div className="vertical-route-not-found">
      <span className="vertical-route-code" aria-hidden="true">
        404
      </span>
      <h1 className="vertical-route-heading">Không tìm thấy trang</h1>
      <p className="vertical-route-body">
        Trang bạn tìm không tồn tại hoặc đã được di chuyển. Hãy quay lại trang
        chủ để tiếp tục.
      </p>
      <div className="vertical-route-actions">
        <Button variant="gold" icon="home" onClick={() => router.push("/")}>
          Về trang chủ
        </Button>
      </div>
    </div>
  );
}
