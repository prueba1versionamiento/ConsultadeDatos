import { Component, OnInit, AfterViewInit, ViewChild, ElementRef } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { LovPersonasComponent } from '../../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperacionVistaComponent } from '../../../../lov/operacion/componentes/lov.operacionVista.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';

@Component({
	selector: 'app-pago-certificado',
	templateUrl: 'pagoCertificado.html',
	standalone: true,
	imports: [SharedModule, LovPersonasComponent, LovOperacionVistaComponent]
})
export class PagoCertificadoComponent extends BaseComponent implements OnInit, AfterViewInit {

	@ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

	@ViewChild('tblret', { static: false }) tblret: ElementRef;

	@ViewChild(LovPersonasComponent, { static: false })
	private lovPersonas: LovPersonasComponent;

	@ViewChild(LovOperacionVistaComponent, { static: false })
	private lovOperacionVista: LovOperacionVistaComponent;


	public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];

	public total = 0;

	constructor(router: Router, appService: AppService) {
		super(router, appService, 'DtoRubro', 'RUBROS', false, false);
		this.componentehijo = this;
	}

	ngOnInit() {
		super.init(this.formFiltros);
		this.consultar();
	}

	ngAfterViewInit() {
		this.ltipoidentificacion = [];
		this.ltipoidentificacion.push({ label: '...', value: null });
		this.ltipoidentificacion.push({ label: 'CÉDULA', value: 'C' });
		this.ltipoidentificacion.push({ label: 'PASAPORTE', value: 'E' });
	}

	crearNuevo() {
		super.crearNuevo();
		this.registro.optlock = 0;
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
		this.rqConsulta.CODIGOCONSULTA = 'RUBROSTRANSACCION';
		this.crearDtoConsulta();
		super.consultar();
	}

	public crearDtoConsulta(): Consulta {
		this.fijarFiltrosConsulta();
		const consulta = super.crearConsulta(this.entityBean, 'Y', 't.nombre', this.mfiltros, this.mfiltrosesp);
		this.addConsulta(consulta);
		return consulta;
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
		if (this.total <= 0) {
			this.mostrarMensajeError('EL MONTO DEBE SER MAYOR A CERO');
			return;
		}
		if (!this.formFiltros.valid) {
			this.mostrarMensajeError('DATOS DE RETIRO REQUERIDOS');
			return;
		}

		this.lmantenimiento = []; // Encerar Mantenimiento

		this.rqMantenimiento.monto = this.total;
		this.rqMantenimiento.cpersona = this.mcampos.cpersona;
		this.crearDtoMantenimiento();
		// para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
		super.grabar({ multiplecommit: false });
	}

	public crearDtoMantenimiento() {
		const mantenimiento = super.getMantenimiento(1, true);
		super.addMantenimientoPorAlias(this.alias, mantenimiento);
	}

	public postCommit(resp: any) {
		super.postCommitEntityBean(resp);
	}

	public consultarDatosOperacion() {
		this.mcampos.npersona = null;
		this.mcampos.cpersona = null;
		this.mcampos.cmoneda = null;

		const rqConsulta: any = new Object();
		rqConsulta.CODIGOCONSULTA = 'OPERACIONVISTACAJA';
		rqConsulta.coperacion = this.mcampos.coperacionvista;

		this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
			.subscribe(
				resp => {
					this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
					if (resp.cod !== 'OK') {
						return;
					}
					this.mcampos.npersona = resp.OPERACION.n_persona;
					this.mcampos.cpersona = resp.OPERACION.cpersona;
					this.mcampos.cmoneda = resp.OPERACION.cmoneda;
					this.mcampos.tipoidentificacion = resp.OPERACION.tipoidentificacion;
					this.mcampos.identificacion = resp.OPERACION.identificacion;

					this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
					this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;
					this.tblret['el'].nativeElement.getElementsByTagName('input')[0].focus();
				},
				error => {
					this.appService.dtoServicios.manejoError(this.tabid, error);
				});
	}



	/**Muestra lov de personas */
	mostrarLovPersonas(): void {
		this.lovPersonas.showDialog();
	}

	/**Retorno de lov de personas. */
	fijarLovPersonasSelec(reg: any): void {
		if (reg.registro !== undefined) {
			this.mcampos.cpersona = reg.registro.cpersona;
			this.mcampos.npersona = reg.registro.nombre;
			this.mcampos.tipoidentificacion = reg.registro.tipoidentificacion;
			this.mcampos.identificacion = reg.registro.identificacion;

			this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
			this.lovOperacionVista.consultar();
			this.lovOperacionVista.showDialog();
		}
	}

	/**Muestra lov de operaciones a la vista para creditos a cuenta. */
	mostrarLovOperacionVista(): void {
		if (this.estaVacio(this.mcampos.cpersona)) {
			this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
			return;
		}
		this.lovOperacionVista.mfiltros.cestatus = 'ACT';
		this.lovOperacionVista.mfiltros.cpersona = this.mcampos.cpersona;
		this.lovOperacionVista.showDialog();
	}

	/**Retorno de lov de operacion de vista. */
	fijarLovOperacionVistaSelec(reg: any): void {
		this.mcampos.cmoneda = reg.registro.cmoneda;
		this.mcampos.coperacionvista = reg.registro.coperacion;

		this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
		this.rqMantenimiento.coperacion = reg.registro.coperacion;

		this.tblret['el'].nativeElement.getElementsByTagName('input')[0].focus();
	}

	public sumaTotal() {
		this.total = 0;
		for (const i in this.lregistros) {
			if (this.lregistros.hasOwnProperty(i)) {
				const item = this.lregistros[i];
				if (!this.estaVacio(item.monto) && !isNaN(item.monto)) {
					this.total += parseFloat(item.monto);
				}
			}
		}
		this.total = parseFloat(this.total.toFixed(2));
	}



	public verificaDatos() {
		if (this.estaVacio(this.mcampos.cpersona)) {
			this.mostrarMensajeInfo('SELECCIONE UN CLIENTE');
			this.mcampos.mismodepositante = false;
			return;
		}
		if (this.mcampos.mismodepositante && this.mcampos.tipoidentificacion !== 'R') {
			this.rqMantenimiento.tipoidentipersonatran = this.mcampos.tipoidentificacion;
			this.rqMantenimiento.identipersonatran = this.mcampos.identificacion;
			this.rqMantenimiento.nombrepersonatran = this.mcampos.npersona;
			this.rqMantenimiento.cpersonatran = this.mcampos.cpersona;
		} else {
			this.rqMantenimiento.tipoidentipersonatran = 'C';
			this.rqMantenimiento.identipersonatran = null;
			this.rqMantenimiento.nombrepersonatran = null;
		}
	}

}
