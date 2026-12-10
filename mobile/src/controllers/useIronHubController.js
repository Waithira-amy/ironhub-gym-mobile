import { useState, useEffect, useCallback } from 'react';
import { Alert, Platform } from 'react-native';
import { apiRequest } from '../models/api';

export const notify = (title, msg) => {
  if (Platform.OS === 'web') {
    window.alert(`${title}: ${msg}`);
  } else {
    Alert.alert(title, msg);
  }
};

export function useIronHubController() {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(null);
  const [tab, setTab] = useState('gym'); // gym | groups | store | cart | hub
  const [loading, setLoading] = useState(true);
  const [backendError, setBackendError] = useState(null);

  const [plans, setPlans] = useState([]);
  const [classes, setClasses] = useState([]);
  const [groups, setGroups] = useState([]);
  const [products, setProducts] = useState([]);
  const [dashboard, setDashboard] = useState(null);

  const [gymFilter, setGymFilter] = useState('All');
  const [storeCategory, setStoreCategory] = useState('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [favorites, setFavorites] = useState({});

  const [cart, setCart] = useState({});
  const [confirmRemoveId, setConfirmRemoveId] = useState(null);
  const [selectedProduct, setSelectedProduct] = useState(null);
  const [selectedOption, setSelectedOption] = useState('Standard');
  const [fulfillment, setFulfillment] = useState('Front-Desk Gym Pickup');

  const [activeGroup, setActiveGroup] = useState(null);
  const [groupPosts, setGroupPosts] = useState([]);
  const [postTitle, setPostTitle] = useState('');
  const [postBody, setPostBody] = useState('');
  const [pinPost, setPinPost] = useState(false);
  const [savedRoutines, setSavedRoutines] = useState([]);

  const refreshAll = useCallback(async (activeToken = token) => {
    setLoading(true);
    setBackendError(null);
    try {
      const [p, c, g, pr] = await Promise.all([
        apiRequest('/plans'),
        apiRequest('/classes'),
        apiRequest('/groups'),
        apiRequest('/products'),
      ]);
      setPlans(p);
      setClasses(c);
      setGroups(g);
      setProducts(pr);

      if (activeToken) {
        const dash = await apiRequest('/dashboard', { token: activeToken });
        setDashboard(dash);
      }
    } catch {
      setBackendError('Backend API offline. Start backend on port 5000, then tap Retry.');
    } finally {
      setLoading(false);
    }
  }, [token]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  const handleAuthSuccess = async (loggedInUser, authToken) => {
    setUser(loggedInUser);
    setToken(authToken);
    await refreshAll(authToken);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setDashboard(null);
    setCart({});
    setSavedRoutines([]);
    setTab('gym');
  };

  const activatePlan = async (planId) => {
    try {
      const res = await apiRequest('/memberships/activate', {
        method: 'POST',
        token,
        body: { planId },
      });
      notify('Membership Active', res.message);
      refreshAll();
    } catch (err) {
      notify('Error', err.message);
    }
  };

  const bookClass = async (classId) => {
    try {
      const res = await apiRequest(`/classes/${classId}/book`, {
        method: 'POST',
        token,
      });
      notify('Spot Reserved', res.message);
      refreshAll();
    } catch (err) {
      notify('Booking Notice', err.message);
    }
  };

  const openGroup = async (group) => {
    setActiveGroup(group);
    try {
      const posts = await apiRequest(`/groups/${group.id}/posts`);
      setGroupPosts(posts);
    } catch (err) {
      notify('Error', err.message);
    }
  };

  const joinGroup = async (groupId) => {
    try {
      const res = await apiRequest(`/groups/${groupId}/join`, {
        method: 'POST',
        token,
      });
      notify('Joined', res.message);
      refreshAll();
    } catch (err) {
      notify('Error', err.message);
    }
  };

  const saveRoutineToProfile = async (groupLabel = 'General Fitness') => {
    if (!postTitle.trim() || !postBody.trim()) {
      return notify('Missing Info', 'Enter a routine title and exercises.');
    }

    const newRoutine = {
      id: Date.now(),
      groupName: groupLabel,
      title: postTitle.trim(),
      routine_body: postBody.trim(),
      createdAt: new Date().toISOString().slice(0, 10),
    };

    setSavedRoutines((prev) => [newRoutine, ...prev]);

    if (activeGroup?.id) {
      try {
        await apiRequest(`/groups/${activeGroup.id}/posts`, {
          method: 'POST',
          token,
          body: {
            title: postTitle.trim(),
            routine_body: postBody.trim(),
            is_pinned: pinPost,
          },
        });
        const updated = await apiRequest(`/groups/${activeGroup.id}/posts`);
        setGroupPosts(updated);
      } catch {
        // Keep local profile save even if backend request fails
      }
    }

    setPostTitle('');
    setPostBody('');
    setPinPost(false);
    notify('Saved to Profile', `"${newRoutine.title}" has been saved to your Hub profile!`);
  };

  const updateCart = (id, delta, maxStock) => {
    setCart((prev) => {
      const next = Math.max(0, Math.min(maxStock, (prev[id] || 0) + delta));
      const copy = { ...prev };
      if (next === 0) delete copy[id];
      else copy[id] = next;
      return copy;
    });
  };

  const toggleFav = (key) => {
    setFavorites((prev) => ({ ...prev, [key]: !prev[key] }));
  };

  const cartEntries = Object.entries(cart);
  const cartCount = cartEntries.reduce((s, [, q]) => s + q, 0);
  const cartTotal = cartEntries.reduce((sum, [id, qty]) => {
    const item = products.find((p) => p.id === Number(id));
    return sum + (item ? item.price_kes * qty : 0);
  }, 0);

  const checkoutStore = async () => {
    const items = cartEntries.map(([productId, quantity]) => ({
      productId: Number(productId),
      quantity,
    }));
    try {
      const res = await apiRequest('/orders', {
        method: 'POST',
        token,
        body: { items, fulfillment_method: fulfillment },
      });
      setCart({});
      setConfirmRemoveId(null);
      notify('Order Placed', `${res.message} Total: KES ${res.total_kes}`);
      refreshAll();
      setTab('hub');
    } catch (err) {
      notify('Checkout Error', err.message);
    }
  };

  return {
    user,
    tab,
    setTab,
    loading,
    backendError,
    refreshAll,
    handleAuthSuccess,
    handleLogout,
    plans,
    classes,
    groups,
    products,
    dashboard,
    gymFilter,
    setGymFilter,
    storeCategory,
    setStoreCategory,
    searchQuery,
    setSearchQuery,
    favorites,
    toggleFav,
    activatePlan,
    bookClass,
    activeGroup,
    setActiveGroup,
    groupPosts,
    openGroup,
    joinGroup,
    postTitle,
    setPostTitle,
    postBody,
    setPostBody,
    pinPost,
    setPinPost,
    savedRoutines,
    saveRoutineToProfile,
    cart,
    cartEntries,
    cartCount,
    cartTotal,
    updateCart,
    confirmRemoveId,
    setConfirmRemoveId,
    selectedProduct,
    setSelectedProduct,
    selectedOption,
    setSelectedOption,
    fulfillment,
    setFulfillment,
    checkoutStore,
  };
}