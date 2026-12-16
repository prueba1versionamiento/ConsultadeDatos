import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovCuentasContablesComponent } from '@cima/modulos/contabilidad/lov/cuentascontables/componentes/lov.cuentasContables.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
	selector: 'app-perfil-prod-estado',
	templateUrl: 'perfilProductoEstado.html',
	standalone: true,
	imports: [SharedModule, LovCuentasContablesComponent]
})
export class PerfilProductoEstadoComponent extends BaseComponent implements OnInit, AfterViewInit {

	@ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

	@ViewChild(LovCuentasContablesComponent, { static: false })
	private lovCta: LovCuentasContablesComponent;

	public ltipoproductototal = []; // Contien todos los tipos de productos de todos los modulos para evitar varias consultas a la base.

	public lproducto: SelectItem[] = [{ label: '...', value: null }];

	public lsaldo: SelectItem[] = [{ label: '...', value: null }];

	public ltipoproducto: SelectItem[] = [{ label: '...', value: null }];

	public lestado: SelectItem[] = [{ label: '...', value: null }];

	constructor(router: Router, appService: AppService) {
		super(router, appService, 'TvisPerfilTipoProductoEstatus', 'TVISPERFILTIPOPRODESTATUS', false, true);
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
		this.registro.pk.cmodulo = 5;
		this.registro.pk.cproducto = this.mfiltros.pk_cproducto;
		this.registro.pk.ctipoproducto = this.mfiltros.pk_ctipoproducto;
	}

	actualizar() {
		super.actualizar();
		if (this.registro.esnuevo) {
			this.registro.mdatos.nomSaldo = this.getLabel(this.lsaldo, this.registro.pk.csaldo);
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
	}

	consultar() {
		if (this.mfiltros.pk_ctipoproducto === undefined) {
			super.mostrarMensajeError('TIPO DE PRODUCTO REQUERIDO');
			return;
		}
		this.crearDtoConsulta();
		super.consultar();
	}

	public crearDtoConsulta() {
		this.fijarFiltrosConsulta();

		const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cestatus, t.pk.csaldo', this.mfiltros, this.mfiltrosesp);
		consulta.addSubquery('TmonSaldo', 'nombre', 'nomSaldo', 'i.pk = t.pk.csaldo');
		consulta.addSubquery('TvisEstatus', 'nombre', 'nestado', 'i.pk = t.pk.cestatus');
		consulta.addSubquery('TconCatalogo', 'nombre', 'ncuenta', 'i.pk.ccuenta = t.codigocontable');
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

	mostrarLovCta(): void {
		this.lovCta.mfiltros.movimiento = true;
		this.lovCta.consultar();
		this.lovCta.showDialog();
	}

	fijarLovCta(reg: any): void {
		this.registro.codigocontable = reg.registro.pk.ccuenta;
		this.registro.mdatos.ncuenta = reg.registro.nombre;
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

	consultarCatalogos(): void {
		this.encerarConsultaCatalogos();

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
		consTipoProd.cantidad = 100;
		this.addConsultaCatalogos('TIPOPRODUCTO', consTipoProd, this.ltipoproducto, this.llenaListaTipoProducto, 'pk.ctipoproducto', this.componentehijo);

		this.ejecutarConsultaCatalogos();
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
}
