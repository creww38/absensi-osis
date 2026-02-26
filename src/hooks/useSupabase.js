import { useState, useCallback } from "react";
import { supabase } from "../utils/supabaseClient";

export const useSupabase = () => {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [data, setData] = useState(null);

  const fetchData = useCallback(async (table, options = {}) => {
    try {
      setLoading(true);
      setError(null);

      let query = supabase.from(table).select(options.select || "*");

      // Apply filters
      if (options.filters) {
        Object.entries(options.filters).forEach(([key, value]) => {
          if (value !== undefined && value !== null && value !== "") {
            query = query.eq(key, value);
          }
        });
      }

      // Apply search
      if (options.search) {
        query = query.or(options.search);
      }

      // Apply ordering
      if (options.orderBy) {
        query = query.order(options.orderBy.field, {
          ascending: options.orderBy.ascending !== false,
        });
      }

      // Apply pagination
      if (options.pagination) {
        const { page, limit } = options.pagination;
        const from = (page - 1) * limit;
        const to = from + limit - 1;
        query = query.range(from, to);
      }

      const { data: result, error: queryError } = await query;

      if (queryError) throw queryError;

      setData(result);
      return { data: result, error: null };
    } catch (err) {
      setError(err.message);
      return { data: null, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const insertData = useCallback(async (table, data) => {
    try {
      setLoading(true);
      setError(null);

      const { data: result, error: insertError } = await supabase
        .from(table)
        .insert([data])
        .select()
        .single();

      if (insertError) throw insertError;

      setData(result);
      return { data: result, error: null };
    } catch (err) {
      setError(err.message);
      return { data: null, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const updateData = useCallback(async (table, id, updates) => {
    try {
      setLoading(true);
      setError(null);

      const { data: result, error: updateError } = await supabase
        .from(table)
        .update(updates)
        .eq("id", id)
        .select()
        .single();

      if (updateError) throw updateError;

      setData(result);
      return { data: result, error: null };
    } catch (err) {
      setError(err.message);
      return { data: null, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const deleteData = useCallback(async (table, id) => {
    try {
      setLoading(true);
      setError(null);

      const { error: deleteError } = await supabase
        .from(table)
        .delete()
        .eq("id", id);

      if (deleteError) throw deleteError;

      return { error: null };
    } catch (err) {
      setError(err.message);
      return { error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const uploadFile = useCallback(async (bucket, file, path) => {
    try {
      setLoading(true);
      setError(null);

      const { data: uploadData, error: uploadError } = await supabase.storage
        .from(bucket)
        .upload(path, file);

      if (uploadError) throw uploadError;

      // Get public URL
      const { data: urlData } = supabase.storage
        .from(bucket)
        .getPublicUrl(path);

      return { data: urlData.publicUrl, error: null };
    } catch (err) {
      setError(err.message);
      return { data: null, error: err.message };
    } finally {
      setLoading(false);
    }
  }, []);

  const subscribeToChanges = useCallback((table, event, callback) => {
    const subscription = supabase
      .channel("table-changes")
      .on(
        "postgres_changes",
        {
          event,
          schema: "public",
          table,
        },
        callback,
      )
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  return {
    loading,
    error,
    data,
    fetchData,
    insertData,
    updateData,
    deleteData,
    uploadFile,
    subscribeToChanges,
    resetError: () => setError(null),
    resetData: () => setData(null),
  };
};
