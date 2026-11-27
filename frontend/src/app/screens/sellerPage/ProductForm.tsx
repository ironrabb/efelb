import React, { FormEvent, useEffect, useState } from "react";
import { Box, Button, MenuItem, Stack, TextField, Typography } from "@mui/material";
import AddPhotoAlternateOutlinedIcon from "@mui/icons-material/AddPhotoAlternateOutlined";
import { Product, ProductInput } from "../../../lib/types/product";
import { ProductCollection, ProductSize } from "../../../lib/enums/product.enum";
import { imageUrl, Messages } from "../../../lib/config";
import { useGlobals } from "../../hooks/useGlobals";
import { sweetErrorHandling } from "../../../lib/sweetAlert";

const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp"];

interface ProductFormProps {
  product?: Product; // edit mode when given
  onSubmit: (input: ProductInput) => Promise<void>;
  onCancel?: () => void;
}

export default function ProductForm(props: ProductFormProps) {
  const { product, onSubmit, onCancel } = props;
  const { t } = useGlobals();
  const [productName, setProductName] = useState(product?.productName ?? "");
  const [productCollection, setProductCollection] = useState(product?.productCollection ?? ProductCollection.BOUQUET);
  const [productSize, setProductSize] = useState(product?.productSize ?? ProductSize.NORMAL);
  const [productPrice, setProductPrice] = useState(product ? String(product.productPrice) : "");
  const [productLeftCount, setProductLeftCount] = useState(product ? String(product.productLeftCount) : "1");
  const [productDesc, setProductDesc] = useState(product?.productDesc ?? "");
  const [files, setFiles] = useState<File[]>([]);
  const [previews, setPreviews] = useState<string[]>([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const urls = files.map((file) => URL.createObjectURL(file));
    setPreviews(urls);
    return () => urls.forEach((url) => URL.revokeObjectURL(url));
  }, [files]);

  /** HANDLERS **/
  const imageHandler = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selected = Array.from(e.target.files ?? []).slice(0, 5);
    if (selected.some((file) => !IMAGE_TYPES.includes(file.type)))
      return sweetErrorHandling(new Error(Messages.error5));
    setFiles(selected);
  };

  const submitHandler = async (e: FormEvent) => {
    e.preventDefault();
    if (!product && !files.length) return sweetErrorHandling(new Error(Messages.error3));
    setLoading(true);
    try {
      await onSubmit({
        productName: productName.trim(),
        productCollection,
        productSize,
        productPrice: Number(productPrice),
        productLeftCount: Number(productLeftCount),
        productDesc: productDesc.trim(),
        productImages: files,
      });
      if (!product) {
        setProductName("");
        setProductPrice("");
        setProductLeftCount("1");
        setProductDesc("");
        setFiles([]);
      }
    } catch (err) {
      sweetErrorHandling(err);
    } finally {
      setLoading(false);
    }
  };

  const shownImages = previews.length ? previews : (product?.productImages ?? []).map((path) => imageUrl(path));

  return (
    <Stack component="form" spacing={2.25} onSubmit={submitHandler}>
      <TextField label={t("name")} value={productName} onChange={(e) => setProductName(e.target.value)} required slotProps={{ htmlInput: { maxLength: 120 } }} />
      <Box sx={{ display: "grid", gap: 2, gridTemplateColumns: { xs: "1fr", sm: "1fr 1fr" } }}>
        <TextField select label={t("collection")} value={productCollection} onChange={(e) => setProductCollection(e.target.value as ProductCollection)}>
          {Object.values(ProductCollection).map((col) => (
            <MenuItem key={col} value={col}>{t(`col_${col}`)}</MenuItem>
          ))}
        </TextField>
        <TextField select label={t("size")} value={productSize} onChange={(e) => setProductSize(e.target.value as ProductSize)}>
          {Object.values(ProductSize).map((size) => (
            <MenuItem key={size} value={size}>{t(`size_${size}`)}</MenuItem>
          ))}
        </TextField>
        <TextField label={t("price")} type="number" value={productPrice} onChange={(e) => setProductPrice(e.target.value)} required slotProps={{ htmlInput: { min: 0, step: 100 } }} />
        <TextField label={t("stock")} type="number" value={productLeftCount} onChange={(e) => setProductLeftCount(e.target.value)} required slotProps={{ htmlInput: { min: 0, step: 1 } }} />
      </Box>
      <TextField label={t("description")} value={productDesc} onChange={(e) => setProductDesc(e.target.value)} multiline minRows={3} slotProps={{ htmlInput: { maxLength: 2000 } }} />

      <Box>
        <Typography variant="body2" color="text.secondary" sx={{ mb: 1 }}>{t("images")}</Typography>
        <Stack direction="row" spacing={1.25} useFlexGap flexWrap="wrap" alignItems="center">
          {shownImages.map((src) => (
            <Box key={src} component="img" src={src} alt="" sx={{ width: 72, height: 72, objectFit: "cover", borderRadius: 3 }} />
          ))}
          <Button component="label" variant="outlined" color="inherit" startIcon={<AddPhotoAlternateOutlinedIcon />} sx={{ borderColor: "divider", height: 72, borderRadius: 3 }}>
            {t("chooseImages")}
            <input hidden type="file" multiple accept="image/jpeg,image/png,image/webp" onChange={imageHandler} />
          </Button>
        </Stack>
      </Box>

      <Stack direction="row" spacing={1.5} justifyContent="flex-end">
        {onCancel && <Button onClick={onCancel} color="inherit">{t("cancel")}</Button>}
        <Button type="submit" variant="contained" size="large" disabled={loading}>
          {product ? t("update") : t("create")}
        </Button>
      </Stack>
    </Stack>
  );
}
