WITH inventory AS (
                SELECT product_id,SUM(quantity) stock,MAX(id) revision FROM stock_movements GROUP BY product_id
            ), last_sales AS (
                SELECT l.product_id,MAX(s.created_at) last_sale_at FROM sale_lines l JOIN sales s ON s.id=l.sale_id GROUP BY l.product_id
            ), source AS (
                SELECT p.*,COALESCE(i.stock,0) stock,COALESCE(i.revision,0) revision,l.last_sale_at,
                CAST(MAX(0,julianday(?) - julianday(COALESCE(l.last_sale_at,p.inactivity_since))) AS INTEGER) days_without_sale
                FROM products p LEFT JOIN inventory i ON i.product_id=p.id LEFT JOIN last_sales l ON l.product_id=p.id
                WHERE p.active=1 AND (p.name LIKE ? OR p.barcode LIKE ? OR p.source_code LIKE ? OR p.source_barcode LIKE ?)
                AND (?='' OR p.category=?)
            ), evaluated AS (
                SELECT *, (low_stock_threshold IS NOT NULL AND stock<=low_stock_threshold) low_stock_alert,
                (inactivity_days IS NOT NULL AND days_without_sale>=inactivity_days) inactivity_alert FROM source
            ) SELECT * FROM evaluated WHERE 1=1;
