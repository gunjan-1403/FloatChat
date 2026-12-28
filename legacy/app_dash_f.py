import streamlit as st
import pandas as pd
import numpy as np
import plotly.express as px
import plotly.graph_objects as go
import json
import os
import pydeck as pdk
from scipy.stats import pearsonr
from datetime import datetime

# Fix for CSS/JS loading error - Add this at the very top
import streamlit.web.bootstrap as bootstrap
import streamlit.config as config
from streamlit.web.server import Server
def render_dashboard():
    # Set configuration to prevent the CSS/JS loading error
    config._set_option("server.enableCORS", True, "test")
    config._set_option("server.enableXsrfProtection", False, "test")
    
    # Page Configuration & Theme (Enhanced Techy Deep Ocean Aesthetic)
    #st.set_page_config(page_title="FloatChat — Ocean Dashboard", layout="wide", initial_sidebar_state="expanded")
    
    
    def load_css_dashboard():
        st.markdown("""
        <style>
        :root {
            --ocean-dark: #0A0E1A;
            --ocean-medium: #1e3a5f;
            --ocean-light: #2e5266;
            --ocean-accent: #00b4d8;
            --ocean-highlight: #90e0ef;
            --foam: #caf0f8;
            --text-primary: #e0f4f4;
            --text-secondary: #a8dadc;
        }
    
        /* Page background */
        .stApp {
            background: linear-gradient(180deg, var(--ocean-dark) 0%, #1e3a5f 100%);
            color: var(--text-primary);
        }
    
        /* Sidebar */
        [data-testid="stSidebar"] {
            background: linear-gradient(180deg, rgba(10,14,26,0.95) 0%, #0A192F 100%);
            border-right: 2px solid var(--ocean-accent);
            backdrop-filter: blur(12px);
        }
        [data-testid="stSidebar"] h2 {
            color: var(--ocean-highlight);
            font-size: 1.3rem;
            text-transform: uppercase;
            letter-spacing: 0.06em;
        }
        [data-testid="stSidebar"] hr {
            border: none;
            border-top: 1px solid rgba(144, 224, 239, 0.25);
            margin: 1rem 0;
        }
    
        /* Tabs */
        .stTabs [data-baseweb="tab-list"] {
            gap: 18px;
            background: linear-gradient(90deg, #0A0E1A 0%, #1E3A5F 100%);
            padding: 10px;
            border-radius: 10px;
            border: 1px solid var(--ocean-accent);
        }
        .stTabs [data-baseweb="tab"] {
            height: 50px;
            background: rgba(46,82,102,0.4);
            border-radius: 8px;
            color: var(--text-primary);
            font-size: 18px;
            text-transform: uppercase;
            padding: 0 20px;
            transition: all 0.3s ease;
            border: 1px solid var(--ocean-accent);
        }
        .stTabs [data-baseweb="tab"]:hover {
            background-color: #2e5266;
            border-color: var(--ocean-highlight);
            box-shadow: 0 0 12px rgba(144,224,239,0.3);
        }
        .stTabs [aria-selected="true"] {
            background: linear-gradient(135deg, var(--ocean-accent) 0%, var(--ocean-medium) 100%);
            color: #fff;
            border: none;
            box-shadow: 0 0 20px rgba(0,180,216,0.6);
        }
    
        /* Buttons */
        .stButton > button {
            background: linear-gradient(135deg, var(--ocean-accent), var(--ocean-medium));
            color: white;
            border: none;
            border-radius: 25px;
            padding: 10px 25px;
            font-weight: 600;
            transition: 0.25s all ease;
            box-shadow: 0 4px 15px rgba(0,180,216,0.3);
        }
        .stButton > button:hover {
            transform: translateY(-2px);
            box-shadow: 0 8px 20px rgba(0,180,216,0.45);
        }
    
        /* Metric cards */
        .metric-card {
            background: rgba(30,58,95,0.55);
            border-radius: 12px;
            padding: 20px;
            border: 1px solid var(--ocean-accent);
            text-align: center;
            box-shadow: 0 4px 15px rgba(0,0,0,0.35);
        }
        .metric-card h2 {
            color: var(--ocean-highlight);
            margin: 0 0 0.5rem 0;
        }
        .metric-card p {
            font-size: 1.6rem;
            font-weight: bold;
            color: var(--text-primary);
            margin: 0;
        }
    
        /* Dataframes */
        .stDataFrame {
            background-color: rgba(30,58,95,0.55);
            border: 1px solid var(--ocean-accent);
            border-radius: 10px;
            color: var(--text-primary);
        }
    
        /* Inputs */
        .stSelectbox > div > div,
        .stMultiselect > div > div {
            background: rgba(46,82,102,0.4);
            border: 1px solid var(--ocean-accent);
            border-radius: 8px;
            color: var(--text-primary);
        }
        .stTextInput > div > div > input {
            background: rgba(46,82,102,0.3);
            border: 1px solid var(--ocean-accent);
            border-radius: 8px;
            padding: 6px 12px;
            color: var(--text-primary);
        }
    
        /* Charts (plotly background override if needed) */
        .js-plotly-plot .plotly .main-svg {
            background: transparent !important;
        }
    
        /* Scrollbar */
        ::-webkit-scrollbar {
            width: 10px;
        }
        ::-webkit-scrollbar-track {
            background: var(--ocean-dark);
        }
        ::-webkit-scrollbar-thumb {
            background: var(--ocean-accent);
            border-radius: 5px;
        }
        ::-webkit-scrollbar-thumb:hover {
            background: var(--ocean-highlight);
        }
        </style>
        """, unsafe_allow_html=True)
    load_css_dashboard()
    
    # Sidebar: Controls and Filters
    st.sidebar.markdown("""
    <div class="header">
        <h1 style="text-align: center; margin: 0; font-size: 2.5rem !important;">🌊 Ocean Dashboard</h1>
        <p style="color: #E2E8F0; text-align: center; margin: 10px 0 0 0; font-size: 1.2rem;">Deep Ocean Exploration</p>
    </div>
    """, unsafe_allow_html=True)
    
    st.sidebar.markdown('<div class="sidebar-expander">', unsafe_allow_html=True)
    st.sidebar.markdown("### Navigation & Filters")
    st.sidebar.markdown("</div>", unsafe_allow_html=True)
    st.write("---")
    
    region = st.sidebar.selectbox("Select Region", list(region_files.keys()))
    df = load_region_df(region_files[region])
    
    if df.empty:
        st.warning(f"No valid data for {region}. Check JSON file.")
        st.stop()
    # --- Notes Section ---
    st.sidebar.markdown("### 📝 Research Notes")
    
    # Initialize notes in session_state if not already
    if "user_notes" not in st.session_state:
        st.session_state["user_notes"] = ""
    
    # Editable notes box (persists because of session_state)
    st.session_state["user_notes"] = st.sidebar.text_area(
        "Write your notes here...",
        value=st.session_state["user_notes"],
        height=200,
        placeholder="Type your observations, hypotheses, or analysis notes..."
    )
    
    # Download notes instantly
    st.sidebar.download_button(
        label="⬇️ Download Notes",
        data=st.session_state["user_notes"],
        file_name=f"notes_{region}_{datetime.now().strftime('%Y%m%d_%H%M%S')}.txt",
        mime="text/plain"
    )
    
    # Parameter Selection
    st.sidebar.markdown("### ⚙️ Parameter Selection")
    # Only show parameters that exist in the dataframe and have at least some non-NaN values
    params = [col for col in ['temp_avg', 'sal_avg', 'potential_density', 'chlorophyll', 'nitrate', 'depth_avg'] 
              if col in df.columns and df[col].notna().any()]
    selected_params = st.sidebar.multiselect("Choose Parameters to Display", params, default=params)
    
    # Tabs for Navigation
    tab1, tab2, tab3, tab4 = st.tabs(["📊 Overview", "📈 Visualizations", "🗺️ Map & Data", "🔬 Advanced Analysis"])
    
    with tab1:
        st.header(f"🌊 {region} Overview")
        col1, col2 = st.columns(2)
        
        with col1:
            st.subheader("📈 Key Statistics")
            
            # Create stats dictionary
            stats = {}
            
            if 'temp_avg' in df and df['temp_avg'].notna().any(): 
                valid_temp = df['temp_avg'].dropna()
                stats["Temperature (°C)"] = f"Avg {valid_temp.mean():.2f} | Min {valid_temp.min():.2f} | Max {valid_temp.max():.2f}"
                st.markdown(f"""
                <div class="stat-card">
                    <h4>🌡️ Temperature (°C)</h4>
                    <p>Avg {valid_temp.mean():.2f} | Min {valid_temp.min():.2f} | Max {valid_temp.max():.2f}</p>
                </div>
                """, unsafe_allow_html=True)
                
            if 'sal_avg' in df and df['sal_avg'].notna().any(): 
                valid_sal = df['sal_avg'].dropna()
                stats["Salinity (PSU)"] = f"Avg {valid_sal.mean():.2f} | Min {valid_sal.min():.2f} | Max {valid_sal.max():.2f}"
                st.markdown(f"""
                <div class="stat-card">
                    <h4>🧂 Salinity (PSU)</h4>
                    <p>Avg {valid_sal.mean():.2f} | Min {valid_sal.min():.2f} | Max {valid_sal.max():.2f}</p>
                </div>
                """, unsafe_allow_html=True)
                
            if 'depth_avg' in df and df['depth_avg'].notna().any(): 
                valid_depth = df['depth_avg'].dropna()
                stats["Depth (m)"] = f"Avg {valid_depth.mean():.2f} | Min {valid_depth.min():.2f} | Max {valid_depth.max():.2f}"
                st.markdown(f"""
                <div class="stat-card">
                    <h4>📏 Depth (m)</h4>
                    <p>Avg {valid_depth.mean():.2f} | Min {valid_depth.min():.2f} | Max {valid_depth.max():.2f}</p>
                </div>
                """, unsafe_allow_html=True)
                
            if 'potential_density' in df and df['potential_density'].notna().any(): 
                valid_density = df['potential_density'].dropna()
                stats["Potential Density (kg/m³)"] = f"Avg {valid_density.mean():.2f} | Std {valid_density.std():.2f}"
                st.markdown(f"""
                <div class="stat-card">
                    <h4>⚖️ Potential Density (kg/m³)</h4>
                    <p>Avg {valid_density.mean():.2f} | Std {valid_density.std():.2f}</p>
                </div>
                """, unsafe_allow_html=True)
                
            if 'chlorophyll' in df and df['chlorophyll'].notna().any(): 
                valid_chl = df['chlorophyll'].dropna()
                stats["Chlorophyll (mg/m³)"] = f"Avg {valid_chl.mean():.2f} | Max {valid_chl.max():.2f}"
                st.markdown(f"""
                <div class="stat-card">
                    <h4>🌿 Chlorophyll (mg/m³)</h4>
                    <p>Avg {valid_chl.mean():.2f} | Max {valid_chl.max():.2f}</p>
                </div>
                """, unsafe_allow_html=True)
                
            if 'nitrate' in df and df['nitrate'].notna().any(): 
                valid_nitrate = df['nitrate'].dropna()
                stats["Nitrate (µM)"] = f"Avg {valid_nitrate.mean():.2f} | Max {valid_nitrate.max():.2f}"
                st.markdown(f"""
                <div class="stat-card">
                    <h4>🧪 Nitrate (µM)</h4>
                    <p>Avg {valid_nitrate.mean():.2f} | Max {valid_nitrate.max():.2f}</p>
                </div>
                """, unsafe_allow_html=True)
            
            if 'latitude' in df.columns and 'longitude' in df.columns and not df.empty:
                st.subheader("🗺️ Spatial Density Heatmap")
                # Filter out NaN coordinates (shouldn't be any after our processing, but just in case)
                valid_coords = df[df['latitude'].notna() & df['longitude'].notna()]
                if not valid_coords.empty:
                    lat_bins = np.linspace(valid_coords['latitude'].min(), valid_coords['latitude'].max(), 20)
                    lon_bins = np.linspace(valid_coords['longitude'].min(), valid_coords['longitude'].max(), 20)
                    heatmap_data, _, _ = np.histogram2d(valid_coords['latitude'], valid_coords['longitude'], bins=[lat_bins, lon_bins])
                    
                    fig_spatial = go.Figure(data=go.Heatmap(
                        z=heatmap_data,
                        x=lon_bins,
                        y=lat_bins,
                        colorscale='Viridis',
                        colorbar=dict(title="Density"),
                        hoverongaps=False
                    ))
                    fig_spatial.update_layout(
                        title="Heatmap of Float Density by Location",
                        plot_bgcolor="#0A0E1A", paper_bgcolor="#0A0E1A", font_color="#E2E8F0",
                        font=dict(family="Exo 2", size=14)
                    )
                    st.plotly_chart(fig_spatial, use_container_width=True)
        
        with col2:
            st.subheader("🔍 Dynamic Insights & Inferences")
            insights = []
            if 'temp_avg' in df and df['temp_avg'].notna().any():
                mean_temp = df['temp_avg'].mean()
                if mean_temp > 25:
                    insights.append(f"The average temperature of {mean_temp:.2f}°C indicates warm surface waters, which often lead to high stratification in the water column.")
                else:
                    insights.append(f"With an average temperature of {mean_temp:.2f}°C, cooler conditions suggest possible deep mixing events.")
            
            if 'temp_avg' in df and 'sal_avg' in df and df['temp_avg'].notna().any() and df['sal_avg'].notna().any():
                # Only calculate correlation for rows where both values are present
                valid_ts = df[df['temp_avg'].notna() & df['sal_avg'].notna()]
                if len(valid_ts) > 1:  # Need at least 2 points for correlation
                    corr_temp_sal, p_val = pearsonr(valid_ts['temp_avg'], valid_ts['sal_avg'])
                    strength = 'strong' if abs(corr_temp_sal) > 0.7 else 'moderate' if abs(corr_temp_sal) > 0.4 else 'weak'
                    insights.append(f"Temperature and salinity exhibit a {strength} correlation of {corr_temp_sal:.2f} (p-value: {p_val:.4f}), highlighting thermohaline coupling.")
            
            if 'chlorophyll' in df and df['chlorophyll'].notna().any():
                mean_chl = df['chlorophyll'].mean()
                insights.append(f"Chlorophyll concentrations average {mean_chl:.2f} mg/m³, indicating varying levels of biological productivity.")
            
            if 'potential_density' in df and df['potential_density'].notna().any() and 'depth_avg' in df and df['depth_avg'].notna().any():
                insights.append(f"The potential density averages {df['potential_density'].mean():.2f} kg/m³, with variations across depths.")
            
            if insights:
                for insight in insights:
                    st.markdown(f'<div class="insight-box">{insight}</div>', unsafe_allow_html=True)
            else:
                st.markdown("No sufficient data for detailed insights.")
            
            if 'temp_avg' in df and 'sal_avg' in df and df['temp_avg'].notna().any() and df['sal_avg'].notna().any():
                st.subheader("📊 T-S Diagram (Temperature-Salinity)")
                # Filter for valid T-S pairs
                valid_ts = df[df['temp_avg'].notna() & df['sal_avg'].notna()]
                if not valid_ts.empty:
                    fig_ts = px.density_heatmap(valid_ts, x='sal_avg', y='temp_avg', 
                                                title="T-S Density Heatmap (Water Mass Identification)",
                                                labels={'color': "Density"},
                                                color_continuous_scale='Viridis')
                    fig_ts.update_layout(
                        plot_bgcolor="#0A0E1A", 
                        paper_bgcolor="#0A0E1A", 
                        font_color="#E2E8F0",
                        font=dict(family="Exo 2", size=14)
                    )
                    st.plotly_chart(fig_ts, use_container_width=True)
                    st.markdown("This T-S diagram visualizes the distribution of temperature and salinity points.")
    
    with tab2:
        st.header("📈 Parameter Visualizations")
        
        for i in range(0, len(selected_params), 2):
            cols = st.columns(2)
            for j, param in enumerate(selected_params[i:i+2]):
                with cols[j]:
                    # Only plot rows where the selected parameter is not NaN
                    valid_data = df[df[param].notna()]
                    if not valid_data.empty:
                        # Use the filtered index for x-axis
                        fig = px.line(valid_data, x=valid_data.index, y=param, 
                                     title=f"{param.replace('_', ' ').title()} across Profiles", 
                                     markers=True)
                        fig.update_layout(
                            plot_bgcolor="#0A0E1A", 
                            paper_bgcolor="#0A0E1A", 
                            font_color="#E2E8F0", 
                            font=dict(family="Exo 2", size=14),
                            xaxis_title="Profile Index",
                            yaxis_title=param.replace('_', ' ').title()
                        )
                        st.plotly_chart(fig, use_container_width=True)
                    else:
                        st.info(f"No valid data available for {param.replace('_', ' ').title()}")
        
        st.subheader("📊 Distributions & Relationships")
        hist_cols = st.columns(2)
        if 'temp_avg' in selected_params and df['temp_avg'].notna().any():
            with hist_cols[0]:
                valid_temp = df[df['temp_avg'].notna()]
                fig_hist_temp = px.histogram(valid_temp, x='temp_avg', title="Temperature Distribution", nbins=20)
                fig_hist_temp.update_layout(
                    plot_bgcolor="#0A0E1A", 
                    paper_bgcolor="#0A0E1A", 
                    font_color="#E2E8F0",
                    font=dict(family="Exo 2", size=14)
                )
                st.plotly_chart(fig_hist_temp, use_container_width=True)
        
        if 'sal_avg' in selected_params and df['sal_avg'].notna().any():
            with hist_cols[1]:
                valid_sal = df[df['sal_avg'].notna()]
                fig_hist_sal = px.histogram(valid_sal, x='sal_avg', title="Salinity Distribution", nbins=20)
                fig_hist_sal.update_layout(
                    plot_bgcolor="#0A0E1A", 
                    paper_bgcolor="#0A0E1A", 
                    font_color="#E2E8F0",
                    font=dict(family="Exo 2", size=14)
                )
                st.plotly_chart(fig_hist_sal, use_container_width=True)
        
        if 'temp_avg' in selected_params and 'sal_avg' in selected_params and df['temp_avg'].notna().any() and df['sal_avg'].notna().any():
            size_col = None
            if 'chlorophyll' in df.columns and df['chlorophyll'].notna().any():
                default_size = df['chlorophyll'].mean()
                df['chlorophyll_size'] = df['chlorophyll'].fillna(default_size)
                size_col = 'chlorophyll_size'
            
            hover_cols = [col for col in ['file', 'latitude', 'longitude'] if col in df.columns]
            
            # Filter for valid T-S pairs
            valid_ts = df[df['temp_avg'].notna() & df['sal_avg'].notna()]
            if not valid_ts.empty:
                fig_scatter = px.scatter(valid_ts, x='temp_avg', y='sal_avg', 
                                         color='depth_avg' if 'depth_avg' in df.columns and df['depth_avg'].notna().any() else None, 
                                         size=size_col,
                                         title="Temperature vs Salinity (Colored by Depth)", 
                                         hover_data=hover_cols)
                fig_scatter.update_layout(
                    plot_bgcolor="#0A0E1A", 
                    paper_bgcolor="#0A0E1A", 
                    font_color="#E2E8F0",
                    font=dict(family="Exo 2", size=14)
                )
                st.plotly_chart(fig_scatter, use_container_width=True)
    
    with tab3:
        st.header("🗺️ Interactive Map & Data Table")
        
        # Create ship icons based on temperature (if available)
        def get_ship_icon(temp):
            if pd.isna(temp):
                return "🚢"  # Default ship
            # Get min/max from non-NaN values only
            valid_temp = df['temp_avg'].dropna()
            if len(valid_temp) < 2:
                return "🚢"
            
            min_temp = valid_temp.min()
            max_temp = valid_temp.max()
            
            # Different ship icons based on temperature
            norm = (temp - min_temp) / (max_temp - min_temp)
            if norm < 0.33:
                return "🛳️"  # Large ship for colder temps
            elif norm < 0.66:
                return "🚢"  # Medium ship
            else:
                return "⛵"  # Sailboat for warmer temps
        
        # Only apply icon logic if temperature data is available
        if 'temp_avg' in df.columns and df['temp_avg'].notna().any():
            df['icon'] = df['temp_avg'].apply(get_ship_icon)
        else:
            df['icon'] = "🚢"  # Default icon if no temperature data
        
        # Create a color scale for the ships
        viridis = px.colors.sequential.Viridis
        
        def get_color(temp):
            if pd.isna(temp):
                return [128, 128, 128]  # Gray for missing values
            # Get min/max from non-NaN values only
            valid_temp = df['temp_avg'].dropna()
            if len(valid_temp) < 2:
                return [37, 99, 235]  # Electric blue
            
            min_temp = valid_temp.min()
            max_temp = valid_temp.max()
            norm = (temp - min_temp) / (max_temp - min_temp)
            idx = int(norm * (len(viridis) - 1))
            hex_color = viridis[idx]
            return list(px.colors.hex_to_rgb(hex_color))
        
        # Only apply color logic if temperature data is available
        if 'temp_avg' in df.columns and df['temp_avg'].notna().any():
            df['icon_color'] = df['temp_avg'].apply(get_color)
        else:
            df['icon_color'] = [[37, 99, 235]] * len(df)  # Default color if no temperature data
        
        # Calculate midpoint for map view
        if not df.empty:
            midpoint = [df['latitude'].mean(), df['longitude'].mean()]
            view_state = pdk.ViewState(
                latitude=midpoint[0], 
                longitude=midpoint[1], 
                zoom=5, 
                pitch=45, 
                bearing=0
            )
            
            tooltip_html = """
            <div class="decktooltip">
                <b>File:</b> {file}<br>
                <b>Lat/Lon:</b> {latitude:.4f}, {longitude:.4f}<br>
                <b>Temp:</b> {temp_avg:.2f}°C<br>
                <b>Sal:</b> {sal_avg:.2f} PSU<br>
                <b>Depth:</b> {depth_avg:.2f} m
            </div>
            """
            
            # Create ship layer
            ship_layer = pdk.Layer(
                "TextLayer",
                data=df,
                get_position='[longitude, latitude]',
                get_text='icon',
                get_size=50,
                get_color='icon_color',
                get_angle=0,
                pickable=True,
            )
            
            # Create background layer for ships with pulsing effect
            background_layer = pdk.Layer(
                "ScatterplotLayer",
                data=df,
                get_position='[longitude, latitude]',
                get_radius=80000,
                get_fill_color='[37, 99, 235, 80]',
                get_line_color='[6, 182, 212]',
                get_line_width=5,
                pickable=False,
            )
            
            deck = pdk.Deck(
                map_style='mapbox://styles/mapbox/dark-v10',
                initial_view_state=view_state,
                layers=[background_layer, ship_layer],
                tooltip={"html": tooltip_html}
            )
            
            st.markdown('<div class="map-container">', unsafe_allow_html=True)
            st.pydeck_chart(deck)
            st.markdown('</div>', unsafe_allow_html=True)
        
        st.subheader("📋 Raw Data Table")
        search_term = st.text_input("🔍 Search Table (e.g., by file or location)")
        if search_term:
            df_display = df[df.apply(lambda row: row.astype(str).str.contains(search_term, case=False).any(), axis=1)]
        else:
            df_display = df
        
        # Format numeric columns for display
        format_dict = {}
        for col in ['temp_avg', 'sal_avg', 'depth_avg', 'potential_density', 'chlorophyll', 'nitrate', 'latitude', 'longitude']:
            if col in df_display.columns:
                format_dict[col] = '{:.2f}'
        
        st.dataframe(df_display.style.format(format_dict), use_container_width=True, height=400)
        
        csv = df.to_csv(index=False)
        st.download_button("📥 Download Data as CSV", csv, f"{region}_data.csv", "text/csv")
    
    with tab4:
        st.header("🔬 Advanced Scientific Analysis")
        
        if len(selected_params) >= 2:
            st.subheader("📊 Parameter Correlations")
            # Filter dataframe to only include selected parameters and rows with valid values for correlation
            corr_df = df[selected_params].dropna()
            if len(corr_df) > 1:  # Need at least 2 rows for correlation
                corr_matrix = corr_df.corr()
                fig_heatmap = go.Figure(data=go.Heatmap(
                    z=corr_matrix.values,
                    x=corr_matrix.columns,
                    y=corr_matrix.columns,
                    colorscale='Viridis',
                    text=np.round(corr_matrix.values, 2),
                    texttemplate="%{text}",
                    hoverinfo='text'
                ))
                fig_heatmap.update_layout(
                    plot_bgcolor="#0A0E1A", 
                    paper_bgcolor="#0A0E1A", 
                    font_color="#E2E8F0", 
                    title="Correlation Heatmap",
                    font=dict(family="Exo 2", size=14)
                )
                st.plotly_chart(fig_heatmap, use_container_width=True)
            else:
                st.info("Not enough valid data points to calculate correlations.")
        
        st.subheader("⚠️ Anomaly Detection (Z-score > 2)")
        anomalies = pd.DataFrame()
        display_cols = selected_params + [col for col in ['file', 'latitude', 'longitude'] if col in df.columns]
        
        for param in selected_params:
            if df[param].std() > 0 and df[param].notna().any():
                valid_data = df[param].dropna()
                z_scores = (valid_data - valid_data.mean()) / valid_data.std()
                param_anomalies = df.loc[z_scores[abs(z_scores) > 2].index, display_cols]
                anomalies = pd.concat([anomalies, param_anomalies])
        
        anomalies = anomalies.drop_duplicates()
        
        if not anomalies.empty:
            st.dataframe(anomalies)
        else:
            st.markdown("No significant anomalies detected.")
        
        # Ensure stats is defined
        if 'stats' not in locals():
            stats = {}
        
        report = f"Region: {region}\n\nStatistics:\n" + "\n".join([f"{k}: {v}" for k, v in stats.items()]) + "\n\nInsights:\n" + "\n".join(insights)
        st.download_button("📄 Download Analysis Report", report, f"{region}_report.txt", "text/plain")