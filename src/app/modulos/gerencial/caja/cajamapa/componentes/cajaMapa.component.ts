import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { MapaComponent } from '@cima/modulos/geografico/util/mapa/componentes/mapa.component';
import { LovAgenciasComponent } from '@cima/modulos/generales/lov/oficinas/componentes/lov.agencias.component';

import * as Highcharts from 'highcharts/highstock';
import { HighchartsChartComponent } from 'highcharts-angular';
import { Dialog } from 'primeng/dialog';
import { Tile as TileLayer, Group } from 'ol/layer.js';
import { TileWMS } from 'ol/source.js';
import { environment } from 'src/environments/environment';

@Component({
	selector: 'app-caja-map',
	templateUrl: 'cajaMapa.html',
	standalone: false
})
export class CajaMapaComponent extends BaseComponent implements OnInit, AfterViewInit {

	@ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

	@ViewChild(LovAgenciasComponent, { static: false })
	private lovagencias: LovAgenciasComponent;

	@ViewChild(Dialog, { static: false })
	dialog;

	@ViewChild(HighchartsChartComponent, { static: false })
	private chart: HighchartsChartComponent;

	@ViewChild('mapaingreso', { static: false })
	private mapaingreso: MapaComponent;

	@ViewChild('mapaegreso', { static: false })
	private mapaegreso: MapaComponent;

	Highcharts = Highcharts;

	chartConstructor = 'stockChart';

	chartOptions: any;

	datosserie: any = null;

	ldetalleagencia: any = null;

	layerIngEfe: any = null;

	layerEgrEfe: any = null;

	debito = null;

	constructor(router: Router, appService: AppService) {
		super(router, appService, 'ABSTRACT', 'CAJA', false, false);
		this.componentehijo = this;
	}

	ngOnInit() {
		super.init(this.formFiltros);
		this.mfiltrosigual.anio = this.anioactual;

		this.chartOptions = {
			rangeSelector: {
				inputEnabled: false,
				selected: 2
			},
			title: {
				text: 'Monitor de servicios'
			},
			subtitle: {
				text: 'Transacciones Exitosas'
			},
			xAxis: {
				type: 'datetime'
			},
			yAxis: {
				title: {
					text: 'Tiempo de ejecución'
				}
			},
			chart: {
				type: 'area',
				zoomType: 'x',
				backgroundColor: {
					linearGradient: { x1: 0, y1: 0, x2: 1, y2: 1 },
					stops: [
						[0, '#ffffff'],
						[1, '#e6e6e6']
					]
				}
			},
			plotOptions: {
				area: {
					fillColor: {
						linearGradient: { x1: 0, y1: 0, x2: 1, y2: 1 },
						stops: [
							[0, '#ffffff'],
							[1, Highcharts.getOptions().colors[0]]
						]
					},
					marker: {
						radius: 5
					},
					lineWidth: 1,
					states: {
						hover: {
							lineWidth: 2
						}
					},
				},
				series: {
					turboThreshold: 10000,
					point: {
						events: {
							click: this.chartPointClick.bind(this)
						}
					}
				}
			},
			tooltip: {
				pointFormat: '<span style="color:{series.color}">{series.name}</span>: <b>{point.y}</b><br/>',
				valueDecimals: 2,
				split: true
			},
			series: [{
				name: 'Monto',
				data: (function () {
					const data = [];
					return data;
				}()),
				color: Highcharts.getOptions().colors[0]
			}, {
				name: 'Cantidad',
				data: (function () {
					const data = [];
					return data;
				}()),
				color: Highcharts.getOptions().colors[1]
			}]
		};
	}

	ngAfterViewInit() {
		this.mapaingreso.idmapa = 'mapaingreso';
		this.mapaegreso.idmapa = 'mapaegreso';
	}


	agregaMapasIngreso(event) {
		this.mapaingreso.paramVista.anio = this.mfiltrosigual.anio;
		const layerProvincias = new TileLayer({
			properties: [{ title: 'Provincias' }],
			source: new TileWMS({
				url: 'http://127.0.0.1:9000/geoserver/zimait/wms',
				params: {
					'FORMAT': 'image/png',
					'VERSION': '1.1.1',
					'LAYERS': 'zimait:provincias_ecuador',
					'exceptions': 'application/vnd.ogc.se_inimage'
				}
			})
		});
		this.layerIngEfe = new TileLayer({
			properties: [{ title: 'Ingreso Efectivo' }],
			source: new TileWMS({
				url: 'http://127.0.0.1:9000/geoserver/zimait/wms',
				params: {
					'FORMAT': 'image/png',
					'VERSION': '1.1.1',
					tiled: true,
					'LAYERS': 'zimait:caj_ingreso_efectivo',
					'exceptions': 'application/vnd.ogc.se_inimage',
					tilesOrigin: -79.5482091847592 + ',' + -2.56753601228541
				}
			})
		});

		const grupoMapas = new Group({
			properties: [{ title: 'Mapas' }],
			layers: [layerProvincias, this.layerIngEfe]
		});

		this.mapaingreso.mapaol.addLayer(grupoMapas);
		this.mapaingreso.actualizaParametros(this.layerIngEfe);
	}

	agregaMapasEgreso(event) {
		this.mapaegreso.paramVista.anio = this.mfiltrosigual.anio;
		const layerProvincias = new TileLayer({
			properties: [{ title: 'Provincias' }],
			source: new TileWMS({
				url: 'http://127.0.0.1:9000/geoserver/zimait/wms',
				params: {
					'FORMAT': 'image/png',
					'VERSION': '1.1.1',
					'LAYERS': 'zimait:provincias_ecuador',
					'exceptions': 'application/vnd.ogc.se_inimage'
				}
			})
		});
		this.layerEgrEfe = new TileLayer({
			properties: [{ title: 'Egreso Efectivo' }],
			source: new TileWMS({
				url: 'http://127.0.0.1:9000/geoserver/zimait/wms',
				params: {
					'FORMAT': 'image/png',
					'VERSION': '1.1.1',
					tiled: true,
					'LAYERS': 'zimait:caj_egreso_efectivo',
					'exceptions': 'application/vnd.ogc.se_inimage',
					tilesOrigin: -79.5482091847592 + ',' + -2.56753601228541
				}
			})
		});

		const grupoMapas = new Group({
			properties: [{ title: 'Mapas' }],
			layers: [layerProvincias, this.layerEgrEfe]
		});
		this.mapaegreso.actualizaParametros(this.layerEgrEfe);
		this.mapaegreso.mapaol.addLayer(grupoMapas);
	}

	public selectRegistro(registro: any) {
	}

	// Inicia CONSULTA *********************
	consultar() {
		this.mapaingreso.paramVista.anio = this.mfiltrosigual.anio;
		this.mapaingreso.paramVista.fini = this.fechaToInteger(this.mfiltrosigual.fini);
		this.mapaingreso.paramVista.ffin = this.fechaToInteger(this.mfiltrosigual.ffin);

		this.mapaegreso.paramVista.anio = this.mfiltrosigual.anio;
		this.mapaegreso.paramVista.fini = this.fechaToInteger(this.mfiltrosigual.fini);
		this.mapaegreso.paramVista.ffin = this.fechaToInteger(this.mfiltrosigual.ffin);

		if (!this.estaVacio(this.mapaingreso.paramVista.fini)) {
			delete this.mapaingreso.paramVista.anio;
			delete this.mapaegreso.paramVista.anio;
			delete this.mfiltrosigual.anio;
		}
		this.mapaingreso.actualizaParametros(this.layerIngEfe);
		this.mapaegreso.actualizaParametros(this.layerEgrEfe);
	}


	private fijarFiltrosConsulta() {
	}

	validaFiltrosConsulta(): boolean {
		return super.validaFiltrosConsulta();
	}

	/**Se llama automaticamente luego de ejecutar una consulta. */
	public postQuery(resp: any) {
		super.postQueryEntityBean(resp);
	}
	// Fin CONSULTA *********************

	// Inicia MANTENIMIENTO *********************
	grabar(): void {
		this.lmantenimiento = []; // Encerar Mantenimiento
		this.crearDtoMantenimiento();
		// para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
		super.grabar();
	}

	public crearDtoMantenimiento() {
		const mantenimiento = super.getMantenimiento(1);
		super.addMantenimientoPorAlias(this.alias, mantenimiento);
	}

	public postCommit(resp: any) {
		super.postCommitEntityBean(resp);
	}

	postQueryMapa(event, debito) {
		this.debito = debito;
		if (!this.estaVacio(event.resp.features) && event.resp.features.length >= 0) {
			this.lovagencias.mfiltrosigual.cpprovincia = event.resp.features[0].properties.cpprovincia;
			this.lovagencias.consultar();
			this.lovagencias.showDialog();
		}
	}

	/**Retorno de lov de personas. */
	fijarLovAgencias(reg: any): void {
		if (reg.registro !== undefined) {
			this.mfiltrosigual.csucursal = reg.registro.pk.csucursal;
			this.mfiltrosigual.cagencia = reg.registro.pk.cagencia;
			this.consultaTotalAgencia();
		}
	}

	consultaTotalAgencia() {
		const rqConsulta: any = new Object();
		rqConsulta.CODIGOCONSULTA = 'INDICADORES_CAJA';
		rqConsulta.ccodigo = 'TOTALAGENCIA';
		rqConsulta.anio = this.mfiltrosigual.anio;
		rqConsulta.indcsucursal = this.mfiltrosigual.csucursal;
		rqConsulta.indcagencia = this.mfiltrosigual.cagencia;
		rqConsulta.debito = this.debito;
		this.mostrarDialogoGenerico = true;

		this.ldetalleagencia = null;
		this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: false }).subscribe(
			resp => {
				this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
				if (resp.cod !== 'OK') {
					return;
				}
				if (!this.estaVacio(resp.LRESPUESTA)) {
					this.chartOptions = {
						rangeSelector: {
							inputEnabled: false,
							selected: 2
						},
						title: {
							text: 'Monto de transacciones diárias'
						},
						subtitle: {
							text: 'Día'
						},
						xAxis: {
							type: 'datetime'
						},
						yAxis: {
							type: 'category',
							title: {
								text: 'Monto'
							}
						},
						chart: {
							type: 'line',
							zoomType: 'x',
							backgroundColor: {
								linearGradient: { x1: 0, y1: 0, x2: 1, y2: 1 },
								stops: [
									[0, '#ffffff'],
									[1, '#e6e6e6']
								]
							}
						},
						plotOptions: {
							area: {
								fillColor: {
									linearGradient: { x1: 0, y1: 0, x2: 1, y2: 1 },
									stops: [
										[0, '#ffffff'],
										[1, Highcharts.getOptions().colors[0]]
									]
								},
								marker: {
									radius: 5
								},
								lineWidth: 1,
								states: {
									hover: {
										lineWidth: 2
									}
								},
							},
							series: {
								turboThreshold: 10000,
								point: {
									events: {
										click: this.chartPointClick.bind(this)
									}
								},
								compare: 'percent',
								showInNavigator: true
							}
						},
						tooltip: {
							pointFormat: '<span style="color:{series.color}">{series.name}</span>: <b>{point.y}</b><br/>',
							valueDecimals: 2,
							split: true
						},
						series: [{
							name: 'Monto',
							data: (function () {
								const data = [];
								for (const i in resp.LRESPUESTA) {
									if (resp.LRESPUESTA.hasOwnProperty(i)) {
										const item = resp.LRESPUESTA[i];
										const anio = item.fcontable.toString().substring(0, 4);
										const mes = item.fcontable.toString().substring(4, 6);
										const dia = item.fcontable.toString().substring(6, 8);
										const fecha = new Date(Number(anio), (Number(mes) - 1), Number(dia));
										data.push({
											x: fecha.getTime(),
											y: item.monto,
											fcontable: item.fcontable
										});
									}
								}
								return data;
							}()),
							color: Highcharts.getOptions().colors[0]
						}, {
							name: 'Cantidad',
							data: (function () {
								const data = [];
								for (const i in resp.LRESPUESTA) {
									if (resp.LRESPUESTA.hasOwnProperty(i)) {
										const item = resp.LRESPUESTA[i];
										const anio = item.fcontable.toString().substring(0, 4);
										const mes = item.fcontable.toString().substring(4, 6);
										const dia = item.fcontable.toString().substring(6, 8);
										const fecha = new Date(Number(anio), (Number(mes) - 1), Number(dia));
										data.push({
											x: fecha.getTime(),
											y: item.cantidad,
											fcontable: item.fcontable
										});
									}
								}
								return data;
							}()),
							color: Highcharts.getOptions().colors[1]
						}]
					};
				}
			},
			error => {
				this.appService.dtoServicios.manejoError(this.tabid, error);
			});
	}

	chartPointClick(event: any) {
		this.mfiltrosigual.fcontable = event.point.fcontable;
		this.consultaDetalleAgencia();
	}

	consultaDetalleAgencia() {
		const rqConsulta: any = new Object();
		rqConsulta.CODIGOCONSULTA = 'INDICADORES_CAJA';
		rqConsulta.ccodigo = 'DETAGENCIA';
		rqConsulta.indfcontable = this.mfiltrosigual.fcontable;
		rqConsulta.indcsucursal = this.mfiltrosigual.csucursal;
		rqConsulta.indcagencia = this.mfiltrosigual.cagencia;
		rqConsulta.debito = this.debito;

		this.ldetalleagencia = null;
		this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API, loading: true }).subscribe(
			resp => {
				this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
				if (resp.cod !== 'OK') {
					return;
				}
				this.ldetalleagencia = resp.LRESPUESTA;
				setTimeout(() => {
					this.dialog.center();
				}, 100);
			},
			error => {
				this.appService.dtoServicios.manejoError(this.tabid, error);
			});
	}
}
