import { Component, OnInit, AfterViewInit } from '@angular/core';
import { Router } from '@angular/router';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SharedModule } from '@cima/util/shared/shared.module';
import { SelectItem } from 'primeng/api';

@Component({
	selector: 'app-persona-comentario',
	templateUrl: '_personaComentario.html',
	standalone: true,
	imports: [SharedModule]
})
export class PersonaComentarioComponent extends BaseComponent implements OnInit, AfterViewInit {

	public lcodigoscomentario: SelectItem[] = [{ label: '...', value: null }];

	public lmodulos: SelectItem[] = [{ label: '...', value: null }];

	constructor(router: Router, appService: AppService) {
		super(router, appService, 'TperComentarios', 'COMENTARIO', false, true);
		this.componentehijo = this;
	}

	ngOnInit() {
		super.init();
	}

	ngAfterViewInit() {
		this.consultarCatalogos();
	}

	crearNuevo() {
		super.crearNuevo();
		this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
		this.registro.porcodigocomentario = false;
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

	// Inicia CONSULTA *********************
	consultar() {
		this.crearDtoConsulta();
		super.consultar();
	}

	public crearDtoConsulta(): Consulta {
		this.fijarFiltrosConsulta();
		const consulta = super.crearConsulta(this.entityBean, 'Y', 't.fvigencia', this.mfiltros, this.mfiltrosesp);
		consulta.addSubquery('TperCodigosComentario', 'comentario', 'ncomentario', 'i.pk = t.ccodigocomentario');
		this.addConsulta(consulta);
		return consulta;
	}

	public fijarFiltrosConsulta() {
		this.mfiltros.pk_ccompania = this.appService.dtoServicios.mradicacion.ccompania;
	}

	validaFiltrosConsulta(): boolean {
		return super.validaFiltrosConsulta();
	}

	/**Se llama automaticamente luego de ejecutar una consulta. */
	public postQuery(resp: any) {
		super.postQueryEntityBean(resp);
		if (this.registro.comentario !== null && this.registro.comentario !== undefined)
			this.registro.comentario = this.registro.comentario.replace(/\\"/g, '"').replace(/\\'/g, "'");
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

	public postCommit(resp: any, dtoext = null) {
		super.postCommitEntityBean(resp, dtoext);
	}

	public encerarComentario() {
		if (this.registro.porcodigocomentario) {
			this.registro.comentario = null;
		} else {
			this.registro.ccodigocomentario = null;
			this.registro.reg.mdatos.ncomentario = null;
		}
	}

	consultarCatalogos(): any {
		this.encerarConsultaCatalogos();

		const consultamod = super.crearConsulta('TgenModulo', 'Y', 't.nombre', null, null);
		consultamod.cantidad = 200;
		this.addConsultaCatalogos('MODULOS', consultamod, this.lmodulos, this.llenaListaCatalogo, 'pk');

		this.ejecutarConsultaCatalogos();
	}
}
