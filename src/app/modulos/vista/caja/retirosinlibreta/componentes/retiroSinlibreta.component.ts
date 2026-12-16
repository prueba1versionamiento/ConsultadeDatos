import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { AlertService } from '@cima/libreria/servicios/cima-lib-alert.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { ElementRef } from '@angular/core';
import { SelectItem, ConfirmationService } from 'primeng/api';
import { LovOperVistaComponent } from '@cima/modulos/vista/lov/oper/componentes/lov.operVista.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { environment } from 'src/environments/environment';
import { ValidadorHuellaVistaComponent } from '@cima/modulos/biometria/huella/util/validadorhuella/componentes/validadorHuellaVista.component';
import { HuellaPersonaDto } from '@cima/modulos/biometria/huella/util/validadorhuella/componentes/huellaPersona.dto';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';
import { CarouselModule } from 'primeng/carousel';
import { ImprimirComponent } from '@cima/util/componentes/imprimircaja/componentes/imprimir.component';

@Component({
	selector: 'app-ret-sinlibreta',
	templateUrl: 'retiroSinlibreta.html',
	standalone: true,
	imports: [SharedModule, LovOperVistaComponent, ImprimirComponent, JasperModule, CarouselModule, ValidadorHuellaVistaComponent]
})
export class RetiroSinlibretaComponent extends BaseComponent implements OnInit, AfterViewInit {

	@ViewChild('formFiltros', { static: true }) formFiltros: NgForm;

	@ViewChild('lavado', { static: false })
	public lavado: JasperComponent;

	@ViewChild('solicitud', { static: false })
	public solicitud: JasperComponent;

	@ViewChild('tblret', { static: false }) tblret: ElementRef;

	@ViewChild('numpapeleta', { static: false }) numpapeleta: ElementRef;

	@ViewChild('banco', { static: false }) banco: ElementRef;

	@ViewChild(LovOperVistaComponent, { static: false })
	private lovOperacionVista: LovOperVistaComponent;

	@ViewChild('identPersonaTran', { static: false }) identPersonaTran: ElementRef;

	@ViewChild(ImprimirComponent, { static: false })
	private imprimir: ImprimirComponent;

	@ViewChild(ValidadorHuellaVistaComponent, { static: true })
	private validadorHuella: ValidadorHuellaVistaComponent;

	public ltipoidentificacion: SelectItem[] = [{ label: '...', value: null }];

	public total = 0;

	public lfirmantes = [];

	// public lpersonashuelladto: HuellaPersonaDto[] = [];

	public ctipoinstruccion: string;

	public condiciongironombre: string;

	public condiciongirocomentario: string;

	public mostrarDialogoCondicionesGiro = false;

	public lineaimporg = null;

	public lineaimp = null;

	public lado = null;

	public controllavado = false;

	public licitudfondos = false;

	public mostrarDialogoImagenes = false;

	public lbancos: SelectItem[] = [{ label: '...', value: null }];

	public lcuentasbancototal: SelectItem[] = [{ label: '...', value: null }];

	public lcuentasbanco: SelectItem[] = [{ label: '...', value: null }];

	public mostrarReporte = false;

	public ltiporetiro: any[];

	public tipoRetiroSeleccionado = "C";

	public isVinculacionFamiliar = false;

	public ccatalogos_control_monto = "CTM";
	public ccatalogos_control_vinculacion = "CVF"

	public montoCheque: number;

	constructor(router: Router, appService: AppService, private confirmationService: ConfirmationService, public alertService: AlertService) {
		super(router, appService, 'DtoRubro', 'RUBROS', false, false);
		this.componentehijo = this;
	}

	ngOnInit() {
		super.init(this.formFiltros);
		this.llenarRubros();
		this.consultarCatalogos();

		this.ltipoidentificacion = [];
		this.ltipoidentificacion.push({ label: '...', value: null });
		this.ltipoidentificacion.push({ label: 'CÉDULA', value: 'C' });
		this.ltipoidentificacion.push({ label: 'PASAPORTE', value: 'E' });

		this.ltiporetiro = [];
		this.ltiporetiro.push({ label: 'Cédula', value: 'C', inactive: false });
		this.ltiporetiro.push({ label: 'Huella', value: 'H', inactive: false });

		if (this.tran === 22) {
			this.ltipoidentificacion.push({ label: 'RUC', value: 'R' });
		}

		this.validadorHuella.onHuellaValidadaListener.subscribe(event => {
			if (event.exito) {
				this.grabarRetiro();
			}
		});
	}

	private llenarRubros() {
		this.lregistros = [];
		if (this.tran === 3 || this.tran === 4) {
			this.lregistros.push({ idreg: 1, rubro: 1, nombre: 'EFECTIVO', monto: null });
		} else {
			this.consultar();
		}
	}
	ngAfterViewInit() {
		this.addEventoEliminarEspacios();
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
		if (this.total < this.montoCheque) {
			this.mostrarMensajeError('VALOR DE RETIRO NO PERMITIDO');
			return;
		}
		if (!this.formFiltros.valid) {
			this.mostrarMensajeError('DATOS DE RETIRO REQUERIDOS');
			return;
		}

		if (this.tran == 4 || this.tran == 3) {
			if (this.validaEspaciosNombre()) {
				this.mostrarMensajeError('EL NOMBRE DEBE TENER AL MENOS 5 CARACTERES')
				return;
			}
		}

		if (!this.estaVacio(this.lineaimp) && !this.estaVacio(this.lineaimporg) && this.lineaimp !== this.lineaimporg) {
			this.rqMantenimiento.lineaimp = this.lineaimp;
		}
		if ((this.tran == 3 || this.tran == 4) && this.tipoRetiroSeleccionado == 'H' && !this.validadorHuella.huellaValida) {
			this.validadorHuella.validarHuellaDigital(this.rqMantenimiento.coperacion, this.ctipoinstruccion);
		} else {
			this.grabarRetiro();
		}
	}

	grabarRetiro() {
		this.lmantenimiento = []; // Encerar Mantenimiento
		this.rqMantenimiento.crearauth = false;
		this.rqMantenimiento.monto = this.total;
		this.rqMantenimiento.cpersona = this.mcampos.cpersona;
		this.rqMantenimiento.tiporetiro = this.tipoRetiroSeleccionado;
		this.rqMantenimiento.cpersonavinculada = this.mcampos.cpersona;
		this.rqMantenimiento.cpersonaFuncionario = this.appService.dtoServicios.mradicacion['cp'];
		let lpersonashuella = [...this.validadorHuella.lpersonas];
		lpersonashuella.forEach(item => {
			item.imagenCapturada = null;
		});
		this.rqMantenimiento.lpersonashuella = lpersonashuella;

		this.crearDtoMantenimiento();
		if (this.controllavado) {
			this.rqMantenimiento.licitudfondos = this.licitudfondos;
		}
		super.grabar({ multiplecommit: false });
	}

	public crearDtoMantenimiento() {
		const mantenimiento = super.getMantenimiento(1, true);
		super.addMantenimientoPorAlias(this.alias, mantenimiento);
	}

	public postCommit(resp: any) {
		if (resp.cod === 'OK') {
			if (resp.ROLEXCESOEFECTIVO) {
				this.alertService.mostrarAlerta(this.construirComentarios(resp.ROLEXCESOEFECTIVO), true);
			}
		}

		super.postCommitEntityBean(resp);
		this.imprimir.ejecutar(resp, true, this.tran == 4 ? true : false, this.tipoRetiroSeleccionado == 'H' ? false : true);

		if (resp.cod === 'VIS-048') {
			this.confirmationService.confirm({
				message: 'SOLICITAR AUTORIZACIÓN ?',
				header: 'Confirmación',
				acceptLabel: 'Sí',
				rejectLabel: 'No',
				acceptIcon: 'pi pi-check',
				rejectIcon: 'pi pi-times',
				accept: () => {
					this.rqMantenimiento.crearauth = true;
					this.rqMantenimiento.isVinculacionYExcesoMonto = false;
					this.rqMantenimiento.cdetalleproceso = this.ccatalogos_control_monto;
					super.grabar({ multiplecommit: false });
				}
			});
		} else if (resp.cod === 'VIS-226') {
			this.confirmationService.confirm({
				message: 'SOLICTAR AUTORIZACIÓN ?',
				header: 'Confirmación',
				acceptLabel: 'Sí',
				rejectLabel: 'No',
				acceptIcon: 'pi pi-check',
				rejectIcon: 'pi pi-times',
				accept: () => {
					this.rqMantenimiento.crearauth = true;
					this.rqMantenimiento.isVinculacionYExcesoMonto = true;
					super.grabar({ multiplecommit: false });
				}
			});
		} else if (resp.cod === 'VIS-225') {
			this.confirmationService.confirm({
				message: 'SOLICTAR AUTORIZACIÓN ?',
				header: 'Confirmación',
				acceptLabel: 'Sí',
				rejectLabel: 'No',
				acceptIcon: 'pi pi-check',
				rejectIcon: 'pi pi-times',
				accept: () => {
					this.rqMantenimiento.crearauth = true;
					this.rqMantenimiento.isVinculacionYExcesoMonto = false;
					this.rqMantenimiento.cdetalleproceso = this.ccatalogos_control_vinculacion;
					super.grabar({ multiplecommit: false });
				}
			});
		}
		else if (resp.cod === 'VIS-227') {
			this.confirmationService.confirm({
				message: 'SOLICTAR AUTORIZACIÓN ?',
				header: 'Confirmación',
				acceptLabel: 'Sí',
				rejectLabel: 'No',
				acceptIcon: 'pi pi-check',
				rejectIcon: 'pi pi-times',
				accept: () => {
					this.rqMantenimiento.crearauth = true;
					this.rqMantenimiento.isVinculacionYExcesoMonto = false;
					this.rqMantenimiento.cdetalleproceso = this.ccatalogos_control_vinculacion;
					super.grabar({ multiplecommit: false });
				}
			});
		} else if (resp.cod === 'VIS-050') {
			this.confirmationService.confirm({
				message: 'AUTORIZACIÓN NEGADA, SOLICITAR NUEVA AUTORIZACIÓN ?',
				header: 'Confirmación',
				acceptLabel: 'Sí',
				rejectLabel: 'No',
				acceptIcon: 'pi pi-check',
				rejectIcon: 'pi pi-times',
				accept: () => {
					this.rqMantenimiento.crearauth = true;
					this.rqMantenimiento.isVinculacionYExcesoMonto = false;
					this.rqMantenimiento.cdetalleproceso = this.ccatalogos_control_monto;
					super.grabar({ multiplecommit: false });
				}
			});
		}

		if (!this.estaVacio(resp.controllavado) && resp.controllavado) {
			this.controllavado = resp.controllavado;
		}

		if (this.tran === 22 && resp.cod === 'OK') {
			this.mostrarReporte = true;
		}
	}

	/**
	 * La consulta se ejecuta en lov de operaciones vista.
	 */
	public manejarDatosLovOperacionVista(resp: any) {
		if (resp.cod !== 'OK') {
			return;
		}
		this.mostrarReporte = false; // solo para la solicitud de emision de cheque
		this.mcampos.coperacionvista = resp.OPERACION.coperacionvista;
		this.mcampos.npersona = resp.OPERACION.n_persona;
		this.mcampos.cpersona = resp.OPERACION.cpersona;
		this.mcampos.cmoneda = resp.OPERACION.cmoneda;
		this.mcampos.tipoidentificacion = resp.OPERACION.tipoidentificacion;
		this.mcampos.identificacion = resp.OPERACION.identificacion;
		this.rqMantenimiento.cmoneda = resp.OPERACION.cmoneda;
		this.rqMantenimiento.coperacion = this.mcampos.coperacionvista;

		this.rqMantenimiento.tipoidentipersonatran = null;
		this.rqMantenimiento.identipersonatran = null;
		this.rqMantenimiento.nombrepersonatran = null;
		this.mcampos.mismodepositante = false;

		this.consultarLineaSlip();
		this.consultarFirmantes();
		// this.tblret['el'].nativeElement.getElementsByTagName('input')[0].focus();
		if (this.tran !== 22) {
			// this.numpapeleta.nativeElement.focus(); ya no hay numero de papeleta
		}

		this.activaOpciones(resp.OPERACION.manejahuella);

		if (this.tran == 3 && resp.OPERACION.manejalibreta == true) {
			setTimeout(() => {
				this.mostrarMensajeError('LA OPERACIÓN MANEJA LIBRETA, REALICE EL RETIRO CON LIBRETA');
			}, 1000);
			return;
		}
		if (this.tran == 4 && resp.OPERACION.manejalibreta != true) {
			setTimeout(() => {
				this.mostrarMensajeError('LA OPERACIÓN NO MANEJA LIBRETA, REALICE EL RETIRO SIN LIBRETA');
			}, 1000);
			return;
		}
	}

	activaOpciones(manejahuella) {
		for (const item of this.ltiporetiro) {
			item.inactive = false;
			if (item.value == 'H' && !manejahuella) {
				item.inactive = true;
				this.tipoRetiroSeleccionado = 'C';
			}
		}

		this.ltiporetiro = [...this.ltiporetiro];
	}

	/**Muestra lov de operaciones a la vista para creditos a cuenta. */
	mostrarLovOperacionVista(): void {
		if (this.tran === 3 || this.tran === 4) {
			this.lovOperacionVista.rqConsulta.permitecuentasacumulacion = '1';
			this.lovOperacionVista.rqConsulta.permitecertificadosaportacion = '1';
		}
		this.lovOperacionVista.mfiltros.cestatus = 'ACT';
		this.lovOperacionVista.showDialogPersona();
	}

	/**Retorno de lov de operacion de vista. */
	fijarLovOperacionVistaSelec(reg: any): void {
		this.mcampos.cpersona = reg.registro.mcampos.cpersona;
		this.mcampos = reg.registro.mcampos;
		this.mcampos.cmoneda = reg.registro.cmoneda;
		this.mcampos.coperacionvista = reg.registro.coperacion;

		this.rqMantenimiento.cmoneda = reg.registro.cmoneda;
		this.rqMantenimiento.coperacion = reg.registro.coperacion;

		this.mostrarReporte = false; // solo para la solicitud de emision de cheque

		this.consultarLineaSlip();
		this.consultarFirmantes();
		// this.tblret['el'].nativeElement.getElementsByTagName('input')[0].focus();
		this.rqMantenimiento.tipoidentipersonatran = null;
		this.rqMantenimiento.identipersonatran = null;
		this.rqMantenimiento.nombrepersonatran = null;
		this.mcampos.mismodepositante = false;
		if (this.tran !== 22) {
			// this.numpapeleta.nativeElement.focus();
		}

		this.activaOpciones(reg.registro.manejahuella);

		if (this.tran == 3 && reg.registro.manejalibreta == true) {
			setTimeout(() => {
				this.mostrarMensajeError('LA OPERACIÓN MANEJA LIBRETA, REALICE EL RETIRO CON LIBRETA');
			}, 1000);
			return;
		}
		if (this.tran == 4 && reg.registro.manejalibreta != true) {
			setTimeout(() => {
				this.mostrarMensajeError('LA OPERACIÓN NO MANEJA LIBRETA, REALICE EL RETIRO SIN LIBRETA');
			}, 1000);
			return;
		}

	}

	public consultarLineaSlip() {
		if (this.tran !== 4) {
			return;
		}
		this.lfirmantes = [];
		this.ctipoinstruccion = null;
		this.condiciongironombre = '';
		this.condiciongirocomentario = '';

		const rqConsulta: any = new Object();
		rqConsulta.CODIGOCONSULTA = 'ULT-LIN-SLIP';
		rqConsulta.coperacion = this.mcampos.coperacionvista;

		this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
			.subscribe(
				resp => {
					this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
					if (resp.cod !== 'OK') {
						return;
					}
					this.lineaimporg = resp.lineaimp;
					this.lineaimp = resp.lineaimp;
					this.lado = resp.lado;
				},
				error => {
					this.appService.dtoServicios.manejoError(this.tabid, error);
				});
	}

	public consultarFirmantes() {
		this.lfirmantes = [];
		this.ctipoinstruccion = null;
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
					this.ctipoinstruccion = resp.ctipoinstruccion;
					this.condiciongironombre = resp.cgnombre;
					this.condiciongirocomentario = resp.cgcomentario;
					this.consultarImagenes();

					this.validadorHuella.lpersonas = [];
					this.lfirmantes.forEach((item, index) => {
						let huelladto = new HuellaPersonaDto();
						huelladto.cpersona = item.cpersona;
						huelladto.identificacion = item.identificacion;
						huelladto.nombre = item.nombre;
						huelladto.crelacionfirma = item.relacion;
						huelladto.titulo = `Firmante: ${index + 1}`;
						this.validadorHuella.lpersonas.push(huelladto);
					});
				},
				error => {
					this.appService.dtoServicios.manejoError(this.tabid, error);
				});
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


	consultarImagenes() {
		this.encerarConsultaImagenes();
		this.marchivosngstr = [];

		this.addConsultaImagen('cfotoduenio', this.mcampos.cpersona);

		this.addConsultaImagen('cfirmaduenio', this.mcampos.cpersona);

		for (const i in this.lfirmantes) {
			if (this.lfirmantes.hasOwnProperty(i)) {
				const item = this.lfirmantes[i];
				this.addConsultaImagen('cfoto' + item.cpersona, item.cpersona);
				this.addConsultaImagen('cfirma' + item.cpersona, item.cpersona);
			}
		}
		if (!this.estaVacio(this.metadataImagenes)) {
			this.ejecutarConsultaImagenes();
		}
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

	consultarCatalogos(): any {
		// Consulta bancos en los retiros en cheque
		this.limpiarMensajes();
		this.lconsulta = [];
		this.rqConsulta.CODIGOCONSULTA = null;


		if (this.tran == 22) { // solo consulta transacciones que emiten cheque
			const mfiltroactivo: any = { activo: 1 };
			const consBancos = super.crearConsulta('TcajBanco', 'Y', 't.nombre', mfiltroactivo, {});
			consBancos.cantidad = 100;
			this.addConsultaPorAlias('BANCOS', consBancos);

			const consCuentasBancos = super.crearConsulta('TcajBancoCuentas', 'Y', 'pk.numerocuenta', mfiltroactivo, {});
			consCuentasBancos.cantidad = 100;
			this.addConsultaPorAlias('CUENTASBANCO', consCuentasBancos);

			const mfiltroparametros = {};
			mfiltroparametros['pk.codigo'] = 'MONTO_CHEQUE';
			const consultaParamMontoMaximo = super.crearConsulta('TgenParametros', 'N', 't.pk', mfiltroparametros, null);
			this.addConsultaPorAlias('TGENPARAMETROS', consultaParamMontoMaximo);
		}

		this.appService.dtoServicios.ejecutarConsultaRest(this.getRequestConsulta('C'), { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
			.subscribe(
				resp => {
					this.limpiarMensajes();
					this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
					this.manejaRespuestaBancos(resp);
				},
				error => {
					this.appService.dtoServicios.manejoError(this.tabid, error);
				});
	}


	/**Manejo respuesta de consulta de catalogos. */
	private manejaRespuestaBancos(resp: any) {
		const msgs = [];
		if (resp.cod === 'OK') {
			this.llenaListaCatalogo(this.lbancos, resp.BANCOS);
			this.lcuentasbancototal = resp.CUENTASBANCO;
			this.montoCheque = resp.TGENPARAMETROS.numero;
		}
	}

	public filtrarCuentasBanco(cbanco: any) {
		this.lcuentasbanco = [];
		this.lcuentasbanco.push({ label: '...', value: null });
		for (const i in this.lcuentasbancototal) {
			if (this.lcuentasbancototal.hasOwnProperty(i)) {
				const reg: any = this.lcuentasbancototal[i];
				if (reg !== undefined && reg.pk.cbanco === Number(cbanco)) {
					this.lcuentasbanco.push({ label: reg.pk.numerocuenta, value: reg.pk.numerocuenta });
				}
			}
		}
	}

	descargarReporteLavado(): void {
		this.lavado.nombreReporteJasper = '5/licitud_fondos_retiro.jasper';
		this.lavado.nombreArchivo = 'LICITUD_FONDOS_' + this.mfiltros.coperacion;

		// Agregar parametros
		this.lavado.parametros.coperacion = this.mcampos.coperacionvista;
		this.lavado.parametros.cmoneda = this.mcampos.cmoneda;
		this.lavado.parametros.monto = this.total + '|number';
		this.lavado.parametros.mismodepositante = this.estaVacio(this.mcampos.mismodepositante) ? false : this.mcampos.mismodepositante;

		this.lavado.parametros.tipoidentificaciontitular = this.mcampos.tipoidentificacion;
		this.lavado.parametros.identificaciontitular = this.mcampos.identificacion;
		this.lavado.parametros.npersonatitular = this.mcampos.npersona;

		this.lavado.parametros.tipoidentificaciontercero = this.rqMantenimiento.tipoidentipersonatran;
		this.lavado.parametros.identificaciontercero = this.rqMantenimiento.identipersonatran;
		this.lavado.parametros.npersonatercero = this.rqMantenimiento.nombrepersonatran;

		this.lavado.generaReporteCore();
	}

	descargarReporte(): void {
		if (this.estaVacio(this.mcampos.cpersona)) {
			return;
		}
		if (this.estaVacio(this.mcampos.coperacionvista)) {
			return this.mostrarMensajeInfo("NECESITA INGRESAR LA CUENTA");
		}
		this.solicitud.nombreReporteJasper = '5/solicitudemisioncheque.jasper';
		this.solicitud.nombreArchivo = 'SOLICITUD EMISION CHEQUE ' + this.mcampos.npersona;
		this.solicitud.parametros.cpersona = this.mcampos.cpersona;
		this.solicitud.parametros.coperacion = this.mcampos.coperacionvista;
		this.solicitud.parametros.beneficiario = this.rqMantenimiento.beneficiario;
		this.solicitud.parametros.monto = this.total.toString();

		this.solicitud.generaReporteCore();
	}



	controlEspacio(event: KeyboardEvent) {
		if (event.key === ' ') {
			event.preventDefault();
		}
	}

	addEventoEliminarEspacios(): void {
		this.identPersonaTran.nativeElement.addEventListener('paste', function (eventPaste) {
			eventPaste.preventDefault();
			let text = '';
			if (eventPaste.clipboardData || eventPaste.originalEvent.clipboardData) {
				text = (eventPaste.originalEvent || eventPaste).clipboardData.getData('text/plain');
			} else if ((<any>window).clipboardData) {
				text = (<any>window).clipboardData.getData('Text');
			}
			let textoSinEspacios = text.replace(/\s/g, "").trim();
			if (document.queryCommandSupported('insertText')) {
				document.execCommand('insertText', false, textoSinEspacios);
			} else {
				document.execCommand('paste', false, textoSinEspacios);
			}
		});
	}

	validaEspaciosNombre(): boolean {
		let nombreValidar = this.rqMantenimiento.nombrepersonatran.replace(/\s/g, "");
		return this.estaVacio(nombreValidar) || nombreValidar.length <= 5;
	}

	verificarEspaciosNombre(value: string): void {
		const trimmedValue = value.trim();
		this.rqMantenimiento.nombrepersonatran = trimmedValue;
	}

	construirComentarios(lcomentarios) {
		let mensaje = "";
		if (this.estaVacio(lcomentarios)) {
			return mensaje;
		}

		for (const msg of lcomentarios) {
			mensaje = mensaje + '<div class="card">' + msg + "</div>";
		}

		return mensaje;
	}
}
