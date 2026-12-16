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
import { CarouselModule } from 'primeng/carousel';

@Component({
	selector: 'app-pago-normal',
	templateUrl: 'certificar.html',
	standalone: true,
	imports: [SharedModule, LovPersonasComponent, LovOperacionVistaComponent, CarouselModule]
})
export class CertificarComponent extends BaseComponent implements OnInit, AfterViewInit {

	@ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

	@ViewChild('tblret', { static: false }) tblret: ElementRef;
	@ViewChild('numcheq', { static: false }) numcheq: ElementRef;

	@ViewChild(LovPersonasComponent, { static: false })
	private lovPersonas: LovPersonasComponent;

	@ViewChild(LovOperacionVistaComponent, { static: false })
	private lovOperacionVista: LovOperacionVistaComponent;


	public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];

	public total = 0;

	private cfotoduenio = null;

	private cfirmaduenio = null;

	public lfirmantes = [];

	public condiciongironombre: string;

	public condiciongirocomentario: string;

	public mostrarDialogoCondicionesGiro = false;

	public mostrarDialogoImagenes = false;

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
			this.mostrarMensajeError('DATOS DE PARA CERTIFICAR CHEQUE REQUERIDOS');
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
					this.consultarFirmantes();
					// this.tblret['el'].nativeElement.getElementsByTagName('input')[0].focus();
					this.numcheq.nativeElement.focus();
				},
				error => {
					this.appService.dtoServicios.manejoError(this.tabid, error);
				});
	}


	public consultarFirmantes() {
		this.lfirmantes = [];
		this.condiciongironombre = '';
		this.condiciongirocomentario = '';

		const rqConsulta: any = new Object();
		rqConsulta.CODIGOCONSULTA = 'CONDICIONES-GIRO-VISTA';
		rqConsulta.coperacion = this.mcampos.coperacionvista;

		this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
			.subscribe(
				resp => {
					this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
					if (resp.cod !== 'OK') {
						return;
					}
					this.lfirmantes = resp.LFIRMANTES;
					this.condiciongironombre = resp.cgnombre;
					this.condiciongirocomentario = resp.cgcomentario;
					this.consultarImagenes();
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
			this.cfotoduenio = null;
			this.cfirmaduenio = null;
			this.mcampos.cpersona = reg.registro.cpersona;
			this.mcampos.npersona = reg.registro.nombre;
			this.mcampos.tipoidentificacion = reg.registro.tipoidentificacion;
			this.mcampos.identificacion = reg.registro.identificacion;
			this.cfotoduenio = reg.registro.cfoto;
			this.cfirmaduenio = reg.registro.cfirma;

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
		this.mcampos.cpersona = reg.registro.mcampos.cpersona;
		this.mcampos.cmoneda = reg.registro.cmoneda;
		this.mcampos.coperacionvista = reg.registro.coperacion;

		this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
		this.rqMantenimiento.coperacion = reg.registro.coperacion;

		this.consultarFirmantes();
		this.numcheq.nativeElement.focus();
	}

	public sumaTotal() {
		this.total = 0;
		for (const i in this.lregistros) {
			if (this.lregistros.hasOwnProperty(i)) {
				const item = this.lregistros[i];
				if (!this.estaVacio(item.monto) && !isNaN(item.monto) && (this.tran === 21 || item.desabilitar)) {
					this.total += parseFloat(item.monto);
				}
			}
		}
		this.total = parseFloat(this.total.toFixed(2));
	}


	consultarImagenes() {
		this.encerarConsultaImagenes();
		this.marchivosngstr = [];
		this.addConsultaImagen('cfotoduenio', this.mcampos.cpersona);

		this.addConsultaImagen('cfirmaduenio', this.mcampos.cpersona);

		for (const i in this.lfirmantes) {
			if (this.lfirmantes.hasOwnProperty(i)) {
				const item = this.lfirmantes[i];
				if (!this.estaVacio(item.cfoto)) {
					this.addConsultaImagen('cfoto' + item.cfoto, item.cfoto);
				}
				if (!this.estaVacio(item.cfirma)) {
					this.addConsultaImagen('cfirma' + item.cfirma, item.cfirma);
				}
			}
		}
		if (!this.estaVacio(this.metadataImagenes)) {
			this.ejecutarConsultaImagenes();
		}
	}


	public calculaComision(monto) {

		const rqConsulta: any = new Object();
		rqConsulta.CODIGOCONSULTA = 'CALCULARCOMISIONES';
		rqConsulta.coperacion = this.mcampos.coperacionvista;
		rqConsulta.cpersona = this.mcampos.cpersona;
		rqConsulta.cconcepto = 6;
		rqConsulta.monto = monto;
		rqConsulta.cmoneda = this.rqMantenimiento.cmoneda;
		rqConsulta.rubro = 1;

		this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
			.subscribe(
				resp => {
					this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
					if (resp.cod !== 'OK') {
						return;
					}
					const lrubrosresp = resp.RUBROS;
					for (const i in this.lregistros) {
						if (this.lregistros.hasOwnProperty(i)) {
							const item = this.lregistros[i];
							for (const j in lrubrosresp) {
								if (lrubrosresp.hasOwnProperty(j)) {
									const itemresp = lrubrosresp[j];
									if (item.rubro === itemresp.rubro) {
										item.monto = itemresp.valor;
									}
								}
							}
						}
					}
					this.sumaTotal();
				},
				error => {
					this.appService.dtoServicios.manejoError(this.tabid, error);
				});
	}

}
