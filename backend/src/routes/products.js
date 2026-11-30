const express = require('express');
const { pool, query } = require('../config/db');
const { requireAuth } = require('../middleware/auth');

const router = express.Router();

async function getProductWithDetails(id, queryProduct = query) {
  const productResult = await queryProduct('SELECT * FROM products WHERE id = $1', [id]);
  if (productResult.rows.length === 0) return null;
  const product = productResult.rows[0];

  const [nutritionResult, imagesResult, stepsResult, subsidiaryResult, videosResult] = await Promise.all([
    queryProduct('SELECT nutrient, value, unit, category, sort_order FROM product_nutrition WHERE product_id = $1 ORDER BY sort_order ASC', [id]),
    queryProduct('SELECT image_url, caption, sort_order FROM product_images WHERE product_id = $1 ORDER BY sort_order ASC', [id]),
    queryProduct('SELECT step_number, instruction FROM product_preparation_steps WHERE product_id = $1 ORDER BY step_number ASC', [id]),
    queryProduct('SELECT id, name, slug FROM subsidiaries WHERE id = $1', [product.subsidiary_id]),
    queryProduct('SELECT video_url, title, sort_order FROM product_videos WHERE product_id = $1 ORDER BY sort_order ASC', [id]),
  ]);

  product.nutrition = nutritionResult.rows;
  product.images = imagesResult.rows;
  product.preparation_steps = stepsResult.rows;
  product.subsidiary = subsidiaryResult.rows[0] || null;
  product.videos = videosResult.rows;

  return product;
}

async function replaceNestedData(query, productId, { nutrition, images, preparation_steps, videos }) {
  if (nutrition !== undefined) await query('DELETE FROM product_nutrition WHERE product_id = $1', [productId]);
  if (images !== undefined) await query('DELETE FROM product_images WHERE product_id = $1', [productId]);
  if (preparation_steps !== undefined) await query('DELETE FROM product_preparation_steps WHERE product_id = $1', [productId]);
  if (videos !== undefined) await query('DELETE FROM product_videos WHERE product_id = $1', [productId]);

  for (const [i, n] of (nutrition ?? []).entries()) {
    await query(
      `INSERT INTO product_nutrition (product_id, nutrient, value, unit, category, sort_order) VALUES ($1,$2,$3,$4,$5,$6)`,
      [productId, n.nutrient, n.value, n.unit, n.category, n.sort_order ?? i]
    );
  }
  for (const [i, img] of (images ?? []).entries()) {
    await query(
      `INSERT INTO product_images (product_id, image_url, caption, sort_order) VALUES ($1,$2,$3,$4)`,
      [productId, img.image_url, img.caption, img.sort_order ?? i]
    );
  }
  for (const [i, s] of (preparation_steps ?? []).entries()) {
    await query(
      `INSERT INTO product_preparation_steps (product_id, step_number, instruction) VALUES ($1,$2,$3)`,
      [productId, s.step_number ?? i + 1, s.instruction]
    );
  }
  for (const [i, v] of (videos ?? []).entries()) {
    await query(
      `INSERT INTO product_videos (product_id, video_url, title, sort_order) VALUES ($1,$2,$3,$4)`,
      [productId, v.video_url, v.title, v.sort_order ?? i]
    );
  }
}

async function withTransaction(operation) {
  const client = await pool.connect();
  try {
    await client.query('BEGIN');
    const result = await operation(client.query.bind(client));
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

router.get('/', async (req, res, next) => {
  try {
    const { sector, subsidiary, all } = req.query;
    let sql = `
      SELECT p.*, s.name AS subsidiary_name, s.slug AS subsidiary_slug
      FROM products p
      LEFT JOIN subsidiaries s ON p.subsidiary_id = s.id
    `;
    const params = [];
    const conditions = [];
    if (all !== 'true') {
      conditions.push('p.is_published = TRUE');
    }
    if (sector) {
      params.push(sector);
      conditions.push(`p.sector = $${params.length}`);
    }
    if (subsidiary) {
      params.push(subsidiary);
      conditions.push(`p.subsidiary_id = $${params.length}`);
    }
    if (conditions.length > 0) {
      sql += ' WHERE ' + conditions.join(' AND ');
    }
    sql += ' ORDER BY p.sort_order ASC, p.name ASC';
    const result = await query(sql, params);
    res.json({ data: result.rows });
  } catch (err) {
    next(err);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const product = await getProductWithDetails(req.params.id);
    if (!product) return res.status(404).json({ error: 'Not found' });
    res.json({ data: product });
  } catch (err) {
    next(err);
  }
});

const productFields = new Set([
  'name', 'slug', 'subsidiary_id', 'sector', 'category', 'description',
  'fda_registration', 'storage_instructions', 'allergens', 'net_weight',
  'cover_image_url', 'video_url', 'sort_order', 'is_published',
]);

function productPayload(body) {
  const { nutrition, images, preparation_steps, videos, ...fields } = body;
  const nested = { nutrition, images, preparation_steps, videos };
  const keys = Object.keys(fields);
  if (keys.some((key) => !productFields.has(key)) ||
      Object.values(nested).some((value) => value !== undefined && !Array.isArray(value))) {
    const error = new Error('Invalid product fields');
    error.status = 400;
    throw error;
  }
  return { keys, values: Object.values(fields), nested };
}

router.post('/', requireAuth, async (req, res, next) => {
  try {
    const { keys, values, nested } = productPayload(req.body);
    const product = await withTransaction(async (query) => {
      const placeholders = keys.map((_, i) => `$${i + 1}`).join(', ');
      const result = await query(
        `INSERT INTO products (${keys.join(', ')}) VALUES (${placeholders}) RETURNING id`,
        values
      );
      const { id } = result.rows[0];
      await replaceNestedData(query, id, nested);
      return getProductWithDetails(id, query);
    });
    res.status(201).json({ data: product });
  } catch (err) {
    next(err);
  }
});

router.put('/:id', requireAuth, async (req, res, next) => {
  try {
    const { keys, values, nested } = productPayload(req.body);
    const { id } = req.params;
    const product = await withTransaction(async (query) => {
      const result = keys.length
        ? await query(
          `UPDATE products SET ${keys.map((key, i) => `${key} = $${i + 1}`).join(', ')} WHERE id = $${keys.length + 1} RETURNING id`,
          [...values, id]
        )
        : await query('SELECT id FROM products WHERE id = $1 FOR UPDATE', [id]);
      if (result.rowCount === 0) return null;
      await replaceNestedData(query, id, nested);
      return getProductWithDetails(id, query);
    });
    if (!product) return res.status(404).json({ error: 'Not found' });
    res.json({ data: product });
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', requireAuth, async (req, res, next) => {
  try {
    const result = await query(`DELETE FROM products WHERE id = $1`, [req.params.id]);
    if (result.rowCount === 0) return res.status(404).json({ error: 'Not found' });
    res.status(204).send();
  } catch (err) {
    next(err);
  }
});

module.exports = router;