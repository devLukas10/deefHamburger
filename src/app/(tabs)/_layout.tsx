import { Tabs } from "expo-router";
import { Heart, House, ReceiptText, ShoppingBag, UserRound } from "lucide-react-native";

export default function TabsLayout() {
  return (
    <Tabs screenOptions={{
      headerShown:false,
      animation:"fade",
      tabBarActiveTintColor:"#E4412A",
      tabBarInactiveTintColor:"rgba(20,20,20,.55)",
      tabBarStyle:{ height:82, paddingTop:8, borderTopWidth:1, borderTopColor:"rgba(20,20,20,.08)" },
      tabBarLabelStyle:{ fontFamily:"Inter-Bold", fontSize:11 },
    }}>
      <Tabs.Screen name="index" options={{ title:"Início", tabBarIcon:({color,size}) => <House size={size} color={color}/> }} />
      <Tabs.Screen name="favorites" options={{ title:"Favoritos", tabBarIcon:({color,size}) => <Heart size={size} color={color}/> }} />
      <Tabs.Screen name="cart" options={{ title:"Carrinho", tabBarIcon:({color,size}) => <ShoppingBag size={size} color={color}/> }} />
      <Tabs.Screen name="order" options={{ title:"Pedidos", tabBarIcon:({color,size}) => <ReceiptText size={size} color={color}/> }} />
      <Tabs.Screen name="profile" options={{ title:"Perfil", tabBarIcon:({color,size}) => <UserRound size={size} color={color}/> }} />
    </Tabs>
  );
}
