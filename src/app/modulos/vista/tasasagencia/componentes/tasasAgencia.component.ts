import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';
import { TasaReferencialModule } from '@cima/modulos/generales/tasareferencial/tasaReferencial.module';

@Component({
	selector: 'app-tasas-agencia',
	templateUrl: 'tasasAgencia.html',
	standalone: true,
	imports: [SharedModule, TasaReferencialModule],
})
export class TasasAgenciaComponent extends BaseComponent implements OnInit, AfterViewInit {

	@ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


	public ltipoproductototal = []; // Contien todos los tipos de productos de todos los modulos para evitar varias consultas a la base.
	public lproducto: SelectItem[] = [{ label: '...', value: null }];
	public lsaldo: SelectItem[] = [{ label: '...', value: null }];
	public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];
	public lmoneda: SelectItem[] = [{ label: '...', value: null }];
	public ltasareferencialtotal = []; // Contien todos las tasas referenciales de todas las monedas.
	public ltasareferencial: SelectItem[] = [{ label: '...', value: null }];
	public loperador: SelectItem[] = [{ label: '...', value: null }];
	public lestado: SelectItem[] = [{ label: '...', value: null }];
	public lsucursales: SelectItem[] = [{ label: '...', value: null }];
	public lagenciastotal: any = [];
	public lagencias: SelectItem[] = [{ label: '...', value: null }];


	constructor(router: Router, appService: AppService) {
		super(router, appService, 'TvisTasasAgencia', 'TVISAGENCIATASAS', false, true);
		this.componentehijo = this;
	}

	ngOnInit() {
		super.init();
		this.consultarCatalogos();
	}

	ngAfterViewInit() {
	}

	crearNuevo() {
		if (this.mfiltros.pk_ctipoproducto === undefined) {
			super.mostrarMensajeError('TIPO DE PRODUCTO REQUERIDO');
			return;
		}
		super.crearNuevo();
		this.registro.optlock = 0;
		this.registro.pk.cmodulo = 5;
		this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
		this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
		this.registro.pk.cagencia = this.mcampos.cagencia;
		this.registro.pk.csucursal = this.mcampos.csucursal;
		this.registro.montominimo = 0;
		this.registro.montomaximo = 99999999;
	}

	actualizar() {
		super.actualizar();
		if (this.registro.esnuevo) {
			this.registro.mdatos.nomMoneda = this.getLabel(this.lmoneda, this.registro.pk.cmoneda);
			this.registro.mdatos.nomSaldo = this.getLabel(this.lsaldo, this.registro.pk.csaldo);
			this.registro.mdatos.nomTasaReferencial = this.getLabel(this.ltasareferencial, this.registro.ctasareferencial);
		}
	}

	eliminar() {
		super.eliminar();
	}

	cancelar() {
		super.cancelar();
	}

	public selectRegistro(registro: any) {
		super.selectRegistro(registro);
		this.filtrarTasaReferencial(registro.pk.cmoneda);
	}

	consultar() {
		if (this.mfiltros.pk_ctipoproducto === undefined) {
			super.mostrarMensajeError('TIPO DE PRODUCTO REQUERIDO');
			return;
		}
		this.crearDtoConsulta();
		this.llenarOperador();
		super.consultar();
	}

	public crearDtoConsulta() {
		this.fijarFiltrosConsulta();
		// Consulta datos.
		const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cestatus, t.pk.csaldo, t.montominimo', this.mfiltros, this.mfiltrosesp);
		consulta.addSubquery('TmonSaldo', 'nombre', 'nomSaldo', 'i.pk = t.pk.csaldo');
		consulta.addSubquery('TgenTasareferencial', 'nombre', 'nomTasaReferencial', 'i.pk.ctasareferencial = t.ctasareferencial');
		consulta.addSubquery('TgenTasareferencial', 'tasa', 'tasaReferencial', 'i.pk.ctasareferencial = t.ctasareferencial');
		consulta.addSubquery('TgenMoneda', 'nombre', 'nomMoneda', 'i.pk = t.pk.cmoneda');
		consulta.addSubquery('TvisEstatus', 'nombre', 'nestado', 'i.pk = t.pk.cestatus');
		consulta.cantidad = 200;
		this.addConsulta(consulta);
		return consulta;
	}

	private fijarFiltrosConsulta() {
	}

	validaFiltrosConsulta(): boolean {
		return super.validaFiltrosConsulta();
	}

	public postQuery(resp: any) {
		super.postQueryEntityBean(resp);
	}

	grabar(): void {
		this.lmantenimiento = []; // Encerar Mantenimiento
		this.crearDtoMantenimiento();
		super.grabar();
	}

	public crearDtoMantenimiento() {
		const mantenimiento = super.getMantenimiento(1);
		super.addMantenimientoPorAlias(this.alias, mantenimiento);
	}

	public postCommit(resp: any) {
		super.postCommitEntityBean(resp);
	}

	public llenaListaTipoProducto(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
		componentehijo.ltipoproductototal = pListaResp;
	}

	// Filtra tipos de productos asociados a un producto.
	public filtrarTipoProducto(cproducto: any) {
		const ltipoproductoaux = [];
		this.ltipoproducto = [];
		for (const i in this.ltipoproductototal) {
			if (this.ltipoproductototal.hasOwnProperty(i)) {
				const registro: any = this.ltipoproductototal[i];
				if (registro.pk.cproducto === cproducto) {
					ltipoproductoaux.push(registro);
				}
			}
		}
		this.llenaListaCatalogo(this.ltipoproducto, ltipoproductoaux, 'pk.ctipoproducto');
		if (ltipoproductoaux.length > 0) {
			this.mfiltros.pk_ctipoproducto = ltipoproductoaux[0].pk.ctipoproducto;
			this.consultar();
		}
	}

	public llenaListaTasaReferencial(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componentehijo = null): any {
		componentehijo.ltasareferencialtotal = pListaResp;
	}

	// Filtra tipos de productos asociados a un producto.
	public filtrarTasaReferencial(cmoneda: any) {
		const lmonedaaux = [];
		this.ltasareferencial = [];
		this.ltasareferencial.push({ label: '...', value: null });
		for (const i in this.ltasareferencialtotal) {
			if (this.ltasareferencialtotal.hasOwnProperty(i)) {
				const registro: any = this.ltasareferencialtotal[i];
				if (registro.pk.cmoneda === cmoneda) {
					lmonedaaux.push(registro);
				}
			}
		}
		this.llenaListaCatalogo(this.ltasareferencial, lmonedaaux, 'pk.ctasareferencial', true);
	}

	llenarOperador() {
		this.loperador = [];
		this.loperador.push({ label: '...', value: null });
		this.loperador.push({ label: 'SUMA', value: '+' });
		this.loperador.push({ label: 'RESTA', value: '-' });
		this.loperador.push({ label: 'PORCENTAJE', value: '%' });
	}

	getLabel(lselectitem: SelectItem[], valor: any): string {
		let nombre = '';
		for (const i in lselectitem) {
			if (lselectitem.hasOwnProperty(i)) {
				const item: SelectItem = lselectitem[i];
				if (item.value === valor) {
					nombre = item.label;
				}
			}
		}
		return nombre;
	}

	public llenarAgenciasTodas(pLista: any, pListaResp, campopk, agregaRegistroVacio = true, componente = null): any {
		componente.lagenciastotal = pListaResp;

		if (componente.lsucursales.length > 1) {
			componente.mcampos.csucursal = componente.appService.dtoServicios.mradicacion.csucursal;
			componente.fijarListaAgencias(componente.mcampos.csucursal);
		}
	}

	fijarListaAgencias(csucursal: any) {
		this.lagencias = [];

		for (const i in this.lagenciastotal) {
			if (this.lagenciastotal.hasOwnProperty(i)) {
				const reg: any = this.lagenciastotal[i];
				if (reg !== undefined && reg.value !== null && reg.pk.csucursal === Number(csucursal)) {
					this.lagencias.push({ label: reg.nombre, value: reg.pk.cagencia });
				}
			}
		}
		if (!this.estaVacio(this.mcampos.csucursal)) {
			this.mcampos.cagencia = this.lagencias[0].value;
		}

	}



	consultarCatalogos(): void {
		this.encerarConsultaCatalogos();

		const consMoneda = super.crearConsulta('TgenMoneda', 'Y', 't.nombre', {}, {});
		consMoneda.cantidad = 50;
		this.addConsultaCatalogos('MONEDA', consMoneda, this.lmoneda, super.llenaListaCatalogo);

		const consEstado = super.crearConsulta('TvisEstatus', 'Y', 't.nombre', {}, {});
		consEstado.cantidad = 50;
		this.addConsultaCatalogos('ESTADO', consEstado, this.lestado, super.llenaListaCatalogo);

		const consSaldo = super.crearConsulta('TmonSaldo', 'Y', 't.nombre', { cmodulo: '5', ctiposaldo: 'INT' }, {});
		consSaldo.cantidad = 50;
		this.addConsultaCatalogos('SALDO', consSaldo, this.lsaldo, super.llenaListaCatalogo);

		const consProd = super.crearConsulta('TgenProducto', 'Y', 't.nombre', { pk_cmodulo: '5' }, {});
		consProd.cantidad = 50;
		this.addConsultaCatalogos('PRODUCTO', consProd, this.lproducto, super.llenaListaCatalogo, 'pk.cproducto');

		const consTipoProd = super.crearConsulta('TgenTipoProducto', 'Y', 't.nombre', { pk_cmodulo: '5' }, {});
		consTipoProd.cantidad = 50;
		this.addConsultaCatalogos('TIPOPRODUCTO', consTipoProd, this.ltipoproducto, this.llenaListaTipoProducto, 'pk.ctipoproducto', this.componentehijo);

		const consTasaRef = super.crearConsulta('TgenTasareferencial', 'Y', 't.nombre', {}, {});
		consTasaRef.cantidad = 50;

		const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
		consultaSucursal.cantidad = 100;
		this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

		const consultaAgencia = super.crearConsulta('TgenAgencia', 'Y', 't.nombre', {}, {});
		consultaAgencia.cantidad = 500;
		this.addConsultaCatalogos('AGENCIA', consultaAgencia, this.lagenciastotal, this.llenarAgenciasTodas, null, this.componentehijo);


		this.addConsultaCatalogos('TASAREFERENCIAL', consTasaRef, this.ltasareferencial, this.llenaListaTasaReferencial, 'pk.ctasareferencial', this.componentehijo);

		this.ejecutarConsultaCatalogos();
	}
}
