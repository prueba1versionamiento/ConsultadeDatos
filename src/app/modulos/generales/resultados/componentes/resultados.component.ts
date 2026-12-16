import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovCatalogosDetalleComponent } from '../../../generales/lov/catalogosdetalle/componentes/lov.catalogosDetalle.component';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
	selector: 'app-resultados',
	templateUrl: 'resultados.html',
	standalone: true,
	imports: [SharedModule, LovCatalogosDetalleComponent],
})
export class ResultadosComponent extends BaseComponent implements OnInit, AfterViewInit {

	@ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

	@ViewChild(LovCatalogosDetalleComponent, { static: false })
	private lovCatalogosDetalle: LovCatalogosDetalleComponent;

	constructor(router: Router, appService: AppService) {
		super(router, appService, 'TgenResultados', 'RESULTADO', false, false);
		this.componentehijo = this;
	}

	ngOnInit() {
		super.init(this.formFiltros);
	}

	ngAfterViewInit() {
		this.lovCatalogosDetalle.mdesabilitaFiltros['pk_ccatalogo'] = true;
		this.lovCatalogosDetalle.mfiltrosigual.pk_ccatalogo = 3;
	}

	crearNuevo() {
		if (!this.validaFiltrosConsulta()) {
			return;
		}
		super.crearNuevo();
		this.registro.optlock = 0;
		this.registro.ccatalogo = this.mfiltrosigual.ccatalogo;
		this.registro.cdetalle = this.mfiltrosigual.cdetalle;
	}

	actualizar() {
		super.actualizar();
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

	public ejecutarCons(event) {
		this.consultar();
	}

	// Inicia CONSULTA *********************
	consultar() {
		this.crearDtoConsulta();
		super.consultar();
	}

	public crearDtoConsulta(): Consulta {
		this.fijarFiltrosConsulta();
		const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk', this.mfiltros, this.mfiltrosesp, this.mfiltrosigual);
		consulta.cantidad = 50;
		this.addConsulta(consulta);
		return consulta;
	}

	private fijarFiltrosConsulta() {
	}

	validaFiltrosConsulta(): boolean {
		if (this.estaVacio(this.mfiltrosigual.ccatalogo)) {
			this.mostrarMensajeError('FILTRO DE CATÁLOGO REQUERIDO');
			return false;
		}
		return true;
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

	/**Muestra lov de catalogos detalle */
	mostrarLovCatalogosDetalle(): void {
		this.lovCatalogosDetalle.consultar();
		this.lovCatalogosDetalle.showDialog();
	}

	/**Retorno de lov de catalogos detalle */
	fijarLovCatalogosDetalleSelec(reg: any): void {
		if (reg.registro !== undefined) {
			this.mfiltrosigual.ccatalogo = reg.registro.pk.ccatalogo;
			this.mfiltrosigual.cdetalle = reg.registro.pk.cdetalle;
			this.mcampos.ncatalogodetalle = reg.registro.nombre;

			this.consultar();
		}
	}

}
