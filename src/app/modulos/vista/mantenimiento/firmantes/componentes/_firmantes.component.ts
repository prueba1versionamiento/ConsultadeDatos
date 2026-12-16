import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { LovPersonasComponent } from '@cima/modulos/personas/lov/personas/componentes/lov.personas.component';
import { JasperComponent } from '@cima/util/componentes/jasper/componentes/jasper.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { environment } from 'src/environments/environment';
import { SharedModule } from '@cima/util/shared/shared.module';
import { JasperModule } from '@cima/util/componentes/jasper/jasper.module';

const CTIPOINSTRUCCIONINDISTINTA = 3;
const CTIPOINSTRUCCIONCONJUNTA = 2;
@Component({
  selector: 'app-firmantes',
  templateUrl: '_firmantes.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, JasperModule]
})
export class FirmantesComponent extends BaseComponent implements OnInit, AfterViewInit {

  public ltipofirma: SelectItem[] = [{ label: '...', value: null }, { label: 'FIRMA', value: "F" }, { label: 'SELLO', value: "S" }];
  public lrelacion: SelectItem[] = [{ label: '...', value: null }];

  @ViewChild(LovPersonasComponent, { static: false })
  private lovPersonas: LovPersonasComponent;

  @ViewChild(JasperComponent, { static: false })
  public jasper: JasperComponent;

  public tipopersona = "";

  public numRegistros: number;
  private titularesnatural = true;
  public cpersonareplegal: any;

  public coperacion = "";
  public tipoidentificacion = "";
  public mostrarReporte = false;

  private ctipoinstruccion: number = null;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TvisFirmantes', 'FIRMANTES', false, true);
  }

  ngOnInit() {
    this.componentehijo = this;
    super.init();
    this.llenarRelacion();
  }

  crearFirmaTitular(reg: any) {
    this.lregistros = [];
    if (reg.registro.tp !== 'N') {
      this.titularesnatural = false;
      this.crearFirmanteRepresentanteLegal(reg.registro.cpersona);
    } else {
      this.crearNuevo();
      this.registro.ctipofirma = 'F';
      this.registro.cpersona = reg.registro.cpersona;
      this.registro.mdatos.npersona = reg.registro.nombre;
      this.actualizar();
    }
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    super.crearNuevo();
    this.registro.ordenpresentacion = 1;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        this.registro.ordenpresentacion = reg.ordenpresentacion + 1;
      }
    }
    this.registro.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
    this.registro.pk.coperacion = this.coperacion;
  }

  actualizar() {
    this.verificarTipoRelacion(this.registro);
    this.fijarTipoFirma();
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
    // La consulta se hace desde el componente padre.
  }

  public crearDtoConsulta(): Consulta {
    const consulta = super.crearConsulta("TvisTipoFirma", 'Y', 't.pk', this.mfiltros, this.mfiltrosesp);
    this.addConsulta(consulta);
    return consulta;
  }

  public fijarFiltrosConsulta(csolicitud: any) {
    this.mfiltros.pk_csolicitud = csolicitud;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosConsulta();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    if (resp.FIRMANTES != undefined)
      this.ltipofirma = resp.FIRMANTES;
    super.postQueryEntityBean(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {
    if (this.registro.esnuevo) {
      this.registro.cpersona = this.mcampos.cpersona;
    }
    this.actualizar();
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

  /**Muestra lov de personas */
  public mostrarLovFirmante(): void {
    this.lovPersonas.mfiltros.tipodepersona = 'N';
    this.lovPersonas.showDialog();
  }

  /**Retorno de lov de personas. */
  public fijarLovFirmanteSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.cpersona = reg.registro.cpersona;
      this.registro.mdatos.npersona = reg.registro.nombre;
    }
  }

  fijarTipoFirma(): void {
    if (this.registro === undefined || this.registro.ctipofirma === undefined) {
      return;
    }
    for (const i in this.ltipofirma) {
      if (this.ltipofirma.hasOwnProperty(i)) {
        const reg: SelectItem = this.ltipofirma[i];
        if (reg.value === this.registro.ctipofirma) {
          this.registro.mdatos.ntipofirma = reg.label;
        }
      }
    }
  }



  llenarRelacion() {
    this.lrelacion = [];
    this.lrelacion.push({ label: '...', value: null });
    this.lrelacion.push({ label: 'Y', value: 'Y' });
    this.lrelacion.push({ label: 'O', value: 'O' });
  }

  public validarFirmates(cpersona: number, ctipoinstruccion: number, esmayoredad: boolean, listapersonaRelacionadas): boolean {
    if (this.titularesnatural) {
      return this.validarFirmanteNatural(cpersona, ctipoinstruccion, esmayoredad, listapersonaRelacionadas);
    } else {
      return this.validarFirmanteJuridico(ctipoinstruccion);
    }
  }

  private validarFirmanteNatural(cpersona: number, ctipoinstruccion: number, esmayoredad: boolean, listapersonaRelacionadas: any): boolean {
    // 1.- si ctipoinstruccion === 1 solo tiene estar como firmante el titular de la cuenta el SOLO cpersona tiene que estar como firmante  (1 solo registro en lregistros)
    // 2.- si (ctipoinstruccion === 2 || ctipoinstruccion === 3 ) validar este el cpersona como firmante y al menos lregistros tenga 2 elementos
    this.numRegistros = 0;
    if (ctipoinstruccion === 1) {
      let firmaTutor = false;
      if (!esmayoredad) {
        // En 5-101 Mantenimiento operación,
        // el tutor firma en representación del menor,
        // por lo tanto no se exige registrarlo como firmante.
        // debe tener al menos un firmante

        if (this.lregistros.length > 0) {
          return true;
        }

        super.mostrarMensajeError(
          'CUANDO ES MENOR DE EDAD DEBE REGISTRARSE AL MENOS UNA FIRMA'
        );
        return false;
      }
      let titularFirmante = this.validarTitularFirmante(cpersona);

      if (this.lregistros.length === 1 && titularFirmante) {
        return true;
      }

      super.mostrarMensajeError('SI LA CONDICIÓN DE FIRMA INDIVIDUAL ÚNICAMENTE EL TITULAR DE CUENTA PUEDE SER FIRMANTE');
      return false;
    }

    if (ctipoinstruccion === 2 || ctipoinstruccion === 3) {
      // aqui la validacion si (ctipoinstruccion === 2 || ctipoinstruccion === 3 ) validar este el cpersona como firmante y al menos lregistros tenga 2 elementos

      let titularFirmante = this.validarTitularFirmante(cpersona);

      if (this.lregistros.length >= 2 && titularFirmante) {
        return true;
      }
      super.mostrarMensajeError('SI LA CONDICIÓN DE FIRMA CONJUNTA O INDISTINTA EL TITULAR DE CUENTA Y UN ALTERNO PUEDE SER FIRMANTE');
      return false;
    }
    return true;
  }

  private validarFirmanteJuridico(ctipoinstruccion: number): boolean {
    this.numRegistros = 0;
    if (this.estaVacio(this.cpersonareplegal)) {
      super.mostrarMensajeError('EL REPRESENTANTE LEGAL DE LA EMPRESA TIENE QUE SER FIRMANTE');
      return false;
    }
    if (ctipoinstruccion === 1) {
      let titularFirmante = this.validarTitularFirmante(this.cpersonareplegal);

      if (this.lregistros.length === 1 && titularFirmante) {
        return true;
      }
      super.mostrarMensajeError('SI LA CONDICIÓN DE GIRO ES FIRMA INDIVIDUAL ÚNICAMENTE EL REPRESENTANTE LEGAL DE LA EMPRESA PUEDE SER FIRMANTE');
      return false;
    }


    // 2 firmas conjuntas
    if (ctipoinstruccion === 2 || ctipoinstruccion === 3) {
      // aqui la validacion si (ctipoinstruccion === 2 || ctipoinstruccion === 3 ) validar este el cpersona como firmante y al menos lregistros tenga 2 elementos
      let titularFirmante = this.validarTitularFirmante(this.cpersonareplegal);

      if (this.lregistros.length >= 2 && titularFirmante) {
        return true;
      }
      super.mostrarMensajeError('SI LA CONDICIÓN DE GIRO ES FIRMA CONJUNTA O INDISTINTA EL REPRESENTANTE LEGAL DE LA EMPRESA Y UN ALETERNO PUEDE SER FIRMANTE');
      return false;
    }
    return true;
  }

  validarTitularFirmante(cpersona: number) {
    let titularFirmante = false;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const reg = this.lregistros[i];
        if (cpersona === reg.cpersona) {
          titularFirmante = true;
        }
      }
    }
    return titularFirmante;
  }

  public crearFirmanteRepresentanteLegal(cpersonaempresa: number) {
    super.limpiarMensajes();
    this.registro.cpersona = null;
    const rqConsulta: any = new Object();
    rqConsulta.grabarlog = '0';
    rqConsulta.CODIGOCONSULTA = 'REPRESENTANTELEGAL';
    rqConsulta.cpersonaempresa = cpersonaempresa;

    this.appService.dtoServicios.ejecutarConsultaRest(rqConsulta, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK') {
            return;
          }
          // manejar respuesta.
          if (!this.estaVacio(resp.cpersonareplegal)) {
            // this.crearNuevo();
            //this.registro.ctipofirma = 'F';
            //this.registro.cpersona = resp.cpersonareplegal;
            // this.registro.mdatos.npersona = resp.nombrereplegal;
            this.cpersonareplegal = resp.cpersonareplegal;
            // this.actualizar();
          }
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

  private descargarReporte() {
    this.jasper.encerar();
    if (this.tipopersona == "J") {
      this.jasper.nombreReporteJasper = '3/actualizacionpersonajuridica.jasper';
      this.jasper.nombreArchivo = 'ACTUALIZACION DE FIRMANTES';

      this.jasper.parametros.coperacion = this.mcampos.coperacionvista;
      this.jasper.parametros.cusuario = this.appService.dtoServicios.mradicacion.cusuario;
    }
    else {
      this.jasper.nombreReporteJasper = '3/actualizacionpersonanatural.jasper';
      this.jasper.nombreArchivo = 'ACTUALIZACION DATOS';
      this.jasper.parametros.cpersona = this.mcampos.cpersona + '|long';
      this.jasper.parametros.csucursalope = this.appService.dtoServicios.mradicacion.csucursal;
      this.jasper.parametros.nombrebalcon = this.appService.dtoServicios.mradicacion['np'];
      this.jasper.parametros.coperacion = this.mcampos.coperacionvista;
    }
    this.jasper.generaReporteCore();
  }

  /**
 * Actualiza el campo crealcion en base al campo ctipoinstruccion de la solicitud
 * @param accion 
 */

  actualizarCampoRelacion(ctipoinstruccion: number) {
    this.ctipoinstruccion = ctipoinstruccion;
    this.lregistros.forEach(registro => {
      this.selectRegistro(registro);
      this.actualizar();
    });
  }

  verificarTipoRelacion(registro: any) {
    //la persona titular no debe tener esa validacion 
    if (this.tipopersona === 'N' && this.estaVacio(this.mcampos.cpersona)) {
      return;
    }

    if (this.tipopersona !== 'N' && this.estaVacio(this.cpersonareplegal)) {
      return;
    }

    if (this.tipopersona === 'N' && registro.cpersona === this.mcampos.cpersona) {
      return;
    }

    if (this.tipopersona !== 'N' && registro.cpersona === this.cpersonareplegal) {
      return;
    }

    if (this.ctipoinstruccion === CTIPOINSTRUCCIONINDISTINTA) {
      registro.relacion = 'O';
    } else if (this.ctipoinstruccion === CTIPOINSTRUCCIONCONJUNTA) {
      registro.relacion = 'Y';
    } else {
      registro.relacion = null;
    }
  }
}
