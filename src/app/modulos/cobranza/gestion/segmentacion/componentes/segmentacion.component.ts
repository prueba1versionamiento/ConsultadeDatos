import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovUsuariosComponent } from '@cima/modulos/seguridad/lov/usuarios/componentes/lov.usuarios.component';
import { SelectItem } from 'primeng/api';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
	selector: 'app-seg-cartera',
	templateUrl: 'segmentacion.html',
	standalone: true,
	imports: [SharedModule, LovUsuariosComponent],
})
export class SegmentacionComponent extends BaseComponent implements OnInit, AfterViewInit {

	@ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

	@ViewChild('usuario', { static: true })
	private lovUsuarios: LovUsuariosComponent;

	public lsucursales: SelectItem[] = [{ label: '...', value: null }];

	public ltipocredito: SelectItem[] = [{ label: '...', value: null }];

	public lcalificacion: SelectItem[] = [{ label: '...', value: null }];

	public ltipogestion: SelectItem[] = [{ label: '...', value: null }];

	constructor(router: Router, appService: AppService) {
		super(router, appService, 'TcobGestion', 'SEGMENTACION', false, false);
		this.componentehijo = this;
	}

	ngOnInit() {
		this.componentehijo = this;
		super.init(this.formFiltros);
		this.consultarCatalogos();
	}

	ngAfterViewInit() {
		this.rqMantenimiento.tipogestion = null;
	}


	// Inicia CONSULTA *********************
	consultar() {
		this.crearDtoConsulta();
		super.consultar();
	}

	public crearDtoConsulta(): Consulta {
		const consulta = super.crearConsulta(this.entityBean, 'Y', 't.totaldeuda desc', this.mfiltros, this.mfiltrosesp);
		consulta.addSubquery('TperPersonaDetalle', 'nombre', 'ncliente', 'i.pk.cpersona=t.cpersona');
		consulta.cantidad = 2000;
		this.addConsulta(consulta);
		return consulta;
	}

	/**Se llama automaticamente luego de ejecutar una consulta. */
	public postQuery(resp: any) {
		super.postQueryEntityBean(resp);
	}

	grabar(): void {
		if (this.estaVacio(this.mfiltros.cpersonagestor)) {
			super.mostrarMensajeError('GESTOR DE COBRANZA REQUERIDO');
			return;
		}
		if (this.estaVacio(this.rqMantenimiento.csucursalasignacion) && this.estaVacio(this.rqMantenimiento.ctipocreditoasignacion)) {
			super.mostrarMensajeError('INGRESE AL MENOS UNA VARIABLE DE SEGMENTACIN');
			return;
		}
		this.rqMantenimiento.cpersonagestor = this.mfiltros.cpersonagestor;
		super.grabar();
	}

	public postCommit(resp: any) {
		super.postCommitEntityBean(resp);
		if (resp.cod === 'OK') {
			this.enproceso = false; // porque no existe un mantenimiento.
			this.mfiltros.pk_cgestion = resp.cgestion;
			this.consultar();
		}
	}

	mostrarLovUsuarios(): void {
		this.lovUsuarios.showDialog();
	}

	fijarLovUsuariosSelec(reg: any): void {
		if (reg.registro !== undefined) {
			this.mfiltros.cpersonagestor = reg.registro.mdatos.cpersona;
			this.mcampos.identificacion = reg.registro.mdatos.identificacion;
			this.mcampos.npersonagestor = reg.registro.mdatos.npersona;
		}
	}

	consultarCatalogos() {
		this.encerarConsultaCatalogos();

		const consultaSucursal = super.crearConsulta('TgenSucursal', 'Y', 't.nombre', {}, {});
		consultaSucursal.cantidad = 1000;
		this.addConsultaCatalogos('SUCURSAL', consultaSucursal, this.lsucursales, super.llenaListaCatalogo, 'pk.csucursal');

		const concalificacion = super.crearConsulta('TgenCalificacion', 'Y', 't.nombre', {}, {});
		concalificacion.cantidad = 20;
		this.addConsultaCatalogos('CALIFICA', concalificacion, this.lcalificacion, super.llenaListaCatalogo);

		const consultatipocre = super.crearConsulta('TgenTipoCredito', 'Y', 't.nombre', {}, {});
		consultatipocre.cantidad = 20;
		this.addConsultaCatalogos('TIPOCRE', consultatipocre, this.ltipocredito, super.llenaListaCatalogo);

		const contiposgestion = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, { pk_ccatalogo: 230, activo: true });
		contiposgestion.cantidad = 100;
		this.addConsultaCatalogos('METODODEPREC', contiposgestion, this.ltipogestion, super.llenaListaCatalogo, 'pk.cdetalle');

		this.ejecutarConsultaCatalogos();
	}

	postQueryCatalogos(resp) {
		this.rqMantenimiento.tipogestion = '1';
	}
}
