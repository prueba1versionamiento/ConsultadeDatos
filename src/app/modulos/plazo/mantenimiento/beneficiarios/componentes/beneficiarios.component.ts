import { Component, OnInit, AfterViewInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { NgForm } from '@angular/forms';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { SelectItem } from 'primeng/api';
import { LovPersonasComponent } from '../../../../personas/lov/personas/componentes/lov.personas.component';
import { LovOperPlazoComponent } from '@cima/modulos/plazo/lov/oper/componentes/lov.operPlazo.component';
import { FormaPagoComponent } from './_formaPago.component';
import { SharedModule } from '@cima/util/shared/shared.module';
@Component({
  selector: 'app-personas-relacion',
  templateUrl: 'beneficiarios.html',
  standalone: true,
  imports: [SharedModule, LovPersonasComponent, LovOperPlazoComponent, FormaPagoComponent],
})
export class BeneficiariosComponent extends BaseComponent implements OnInit, AfterViewInit {

  @ViewChild('formFiltros', { static: true }) formFiltros: NgForm;


  @ViewChild('personarel', { static: false })
  private lovPersonarel: LovPersonasComponent;

  @ViewChild(LovOperPlazoComponent, { static: false })
  private lovOperacion: LovOperPlazoComponent;

  @ViewChild(FormaPagoComponent, { static: true })
  formapago: FormaPagoComponent;


  public lrelacion: SelectItem[] = [{ label: '...', value: null }];
  public lrelacionAux: SelectItem[] = [{ label: '...', value: null }];
  private beneficiarioaux = 0;

  private beneficiarioEndoso = 'BENEFICIARIO DEL ENDOSO';
  private beneficiarioEndosoOpcion = 11;
  private beneficiario = 1;

  private carateraVencida: boolean = false;
  private codeudorGaranteVencida: boolean = false;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TplaOperacionPersona', 'TPLASOPERACIONPERSONA', false, true);
    this.componentehijo = this;
  }

  ngOnInit() {
    super.init(this.formFiltros);
    this.consultarCatalogos();
  }

  ngAfterViewInit() {
  }

  crearNuevo() {
    if (this.estaVacio(this.mcampos.coperacion)) {
      this.mostrarMensajeError('OPERACIÓN REQUERIDA');
      return;
    }
    super.crearNuevo();
    this.registro.pk.coperacion = this.mcampos.coperacion;
    this.registro.pk.ccompania = this.appService.dtoServicios.mradicacion.ccompania;
  }

  actualizar() {
    super.actualizar();
    const porcentale = this.getPorcentaje();

    if (porcentale > 100) {
      super.mostrarMensajeError('PORCENTAJE DE LOS BENEFICIARIOS NO PUEDE EXECER EL 100%');
      return;
    }

    /*     if (this.registro.porcentaje == 100) {
          this.registro.mdatos.auxrelacion = this.beneficiarioEndosoOpcion;
        } */

    //HACER EL AJUSTE CON UN CAMPO EXTRA
    if (this.registro.mdatos.auxrelacion == this.beneficiarioEndosoOpcion) {
      this.registro.crelacion = this.beneficiario;
      this.registrarEtiqueta(this.registro, this.lrelacion, 'mdatos.auxrelacion', 'nrelacion');

    } else {
      this.registro.crelacion = this.registro.mdatos.auxrelacion;
      this.registrarEtiqueta(this.registro, this.lrelacionAux, 'mdatos.auxrelacion', 'nrelacion');
    }

  }

  eliminar() {
    super.eliminar();
    this.limpiarMensajes();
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
    const consulta = super.crearConsulta(this.entityBean, 'Y', 't.pk.cpersona', this.mfiltros, this.mfiltrosesp);
    consulta.addSubquery('TplaRelacionPersona', 'nombre', 'nrelacion', 'i.pk = t.crelacion');
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.pk.cpersona');
    consulta.addSubquery('TplaOperacion', 'fcesion', 'nfcesion', 'i.pk = t.pk.coperacion');

    this.addConsulta(consulta);

    const conFormaPago = this.formapago.crearDtoConsulta();
    this.addConsultaPorAlias(this.formapago.alias, conFormaPago);

    const filtroOperacion = {
      cpersona: this.mcampos.cpersona,
      cestatus: 'VEN'
    }

    const ConsultaOperacion = super.crearConsulta('TcarOperacion', 'Y', 't.pk', filtroOperacion, null)
    this.addConsultaPorAlias('TCAROPERACIONVERIFICACION', ConsultaOperacion);

    const filtroCodeudorGarante = {
      cestatus: 'VEN'
    }

    const consultaCodeudorGarante = super.crearConsulta('TcarOperacion', 'Y', 't.pk', filtroCodeudorGarante, null)
    this.addConsultaPorAlias('TCAROPERACIONVERIFICACIONCODEUDORGARANTE', consultaCodeudorGarante);
    consultaCodeudorGarante.addFiltroEspecial('t.pk', `in(select i.pk.coperacion from TcarOperacionPersona i where i.crelacion in (1,2) and i.pk.cpersona = ${this.mcampos.cpersona} and i.pk.ccompania = ${this.appService.dtoServicios.mradicacion.ccompania})`);

    return consulta;
  }

  public fijarFiltrosConsulta() {
    this.mfiltros.pk_coperacion = this.mcampos.coperacion;
    this.formapago.mfiltros.pk_coperacion = this.mcampos.coperacion;
  }

  validaFiltrosConsulta(): boolean {
    return super.validaFiltrosRequeridos();
  }

  /**Se llama automaticamente luego de ejecutar una consulta. */
  public postQuery(resp: any) {
    if (resp.TPLASOPERACIONPERSONA) {
      resp.TPLASOPERACIONPERSONA.forEach(src => {
        //AGREGAMOS UN CAMPO QUE NOS PERMITA MANIPULAR LA INFORMACION EN PANTALLA
        if (!this.estaVacio(src.mdatos.nfcesion)) {
          src.mdatos.nrelacion = this.beneficiarioEndoso;
          src.mdatos.auxrelacion = this.beneficiarioEndosoOpcion;
        } else {
          src.mdatos.auxrelacion = src.crelacion;
        }
      });
    }

    if (resp.TCAROPERACIONVERIFICACION && resp.TCAROPERACIONVERIFICACION.length > 0) {
      this.carateraVencida = true;
    } else {
      this.carateraVencida = false;
    }

    if (resp.TCAROPERACIONVERIFICACIONCODEUDORGARANTE && resp.TCAROPERACIONVERIFICACIONCODEUDORGARANTE.length > 0) {
      this.codeudorGaranteVencida = true;
    } else {
      this.codeudorGaranteVencida = false;
    }

    super.postQueryEntityBean(resp);
    this.formapago.postQuery(resp);
  }
  // Fin CONSULTA *********************

  // Inicia MANTENIMIENTO *********************
  grabar(): void {

    if (this.carateraVencida || this.codeudorGaranteVencida) {
      super.mostrarMensajeError('TITULAR CON DEUDAS VENCIDAS');
      return;
    }

    const porcentale = this.getPorcentaje();
    if (porcentale !== 100) {
      super.mostrarMensajeError('EL PORCENTAJE DE BENEFICIARIO ENDOSADO DEBE SER DEL 100%');
      return;
    }
    if (this.validarUnBeneficiario()) {
      this.mostrarMensajeError('DEBE EXISTIR SOLO UN BENEFICIARIO');
      return;
    }
    if (!this.validarFormaPagoCredito()) {
      this.mostrarMensajeError('LA FORMA DE PAGO TIENE QUE SE SER CREDITO A CUENTA A LA VISTA');
      return;
    }
    if (this.estaVacio(this.mcampos.comentario)) {
      this.mostrarMensajeError('INGRESAR COMENTARIO DE LA OPERACIÓN EN LA SECCIÓN DE COMENTARIO.');
      return;
    }
    this.lmantenimiento = []; // Encerar Mantenimiento
    this.crearDtoMantenimiento();
    // para adicionar otros entity bean super.addMantenimientoPorAlias("alias",mantenimiento);  pude ser de otros componentes
    this.rqMantenimiento.coperacion = this.mcampos.coperacion;
    this.rqMantenimiento.comentario = this.mcampos.comentario;

    super.grabar();
  }

  public crearDtoMantenimiento() {
    const mantenimiento = super.getMantenimiento(1);
    super.addMantenimientoPorAlias(this.alias, mantenimiento);

    const manfp = this.formapago.getMantenimiento(2);
    super.addMantenimientoPorAlias(this.formapago.alias, manfp);
  }

  public postCommit(resp: any, dtoext = null) {
    super.postCommitEntityBean(resp, dtoext);
    this.formapago.postCommit(resp);
  }


  /**Muestra lov de personas */
  mostrarLovPersonaRel(): void {
    this.lovPersonarel.showDialog();
  }

  /**Retorno de lov de personas. */
  fijarLovPersonaRelSelec(reg: any): void {
    if (reg.registro !== undefined) {
      this.registro.pk.cpersona = reg.registro.cpersona;
      this.registro.mdatos.npersona = reg.registro.nombre;
      this.formapago.tipopersona = reg.registro.tp;
    }
  }

  /**
   * La consulta se ejecuta en lov de operaciones vista.
   */
  public manejarDatosLovOperacionPlazo(resp: any) {
    if (resp.cod !== 'OK') {
      return;
    }
    this.mcampos.coperacion = resp.OPERACION[0].coperacion;
    this.mcampos.cmoneda = resp.OPERACION[0].cmoneda;
    this.mcampos.cpersona = resp.OPERACION[0].cpersona;
    this.consultar();
  }

  /**Muestra lov de operaciones de cartera. */
  mostrarLovOperacionPlazo(): void {
    this.lovOperacion.mfiltrosigual.cestatus = 'VIG';
    this.lovOperacion.showDialogPersona();
  }

  /**Retorno de lov de operacion. */
  fijarLovOperacionPlazoSelec(reg: any): void {
    this.limpiarMensajes();
    this.mcampos.coperacion = reg.registro.coperacion;
    this.mcampos.cmoneda = reg.registro.cmoneda;
    this.mcampos.cpersona = reg.registro.cpersona;
    this.consultar();
  }

  private getPorcentaje(): number {
    let porcentaje = 0;
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item: any = this.lregistros[i];
        if (!this.estaVacio(item.porcentaje)) {
          porcentaje = porcentaje + item.porcentaje;
        }
      }
    }
    return porcentaje;
  }

  consultarCatalogos(): any {
    this.encerarConsultaCatalogos();

    const consultaRel = super.crearConsulta('TplaRelacionPersona', 'Y', 't.nombre', { esbeneficiario: true }, {});
    consultaRel.cantidad = 100;
    this.addConsultaCatalogos('PERSONASRELACION', consultaRel, null, null, 'pk');

    this.ejecutarConsultaCatalogos();
  }


  postQueryCatalogos(resp) {
    if (!this.estaVacio(resp.PERSONASRELACION)) {
      this.lrelacion = [{ label: '...', value: null }];
      this.lrelacionAux = [{ label: '...', value: null }];

      resp.PERSONASRELACION.forEach(item => {
        this.lrelacion.push({ label: item.nombre, value: item.pk });
        this.lrelacionAux.push({ label: item.nombre, value: item.pk });
      });

      //SE CREA UNA OPCION ADICIONAL PARA MOSTRAR LA OPCION BENEFICIARIO ENDOSO
      this.lrelacion.push({ label: this.beneficiarioEndoso, value: this.beneficiarioEndosoOpcion })
    }
  }


  // Valida que no exista mas de un beneficiario antes de guardar
  validarUnBeneficiario(): boolean {
    this.beneficiarioaux = 0;
    // lista esta vacia
    if (this.estaVacio(this.lregistros)) {
      return true;
    }
    // verifica si hay un cotitular o mas de un beneficiario
    for (const i in this.lregistros) {
      if (this.lregistros.hasOwnProperty(i)) {
        const item: any = this.lregistros[i];
        if (item.crelacion === this.beneficiario) {
          this.beneficiarioaux += 1;
          if (this.beneficiarioaux > 1) {
            return true;
          }
        }
        if (item.crelacion === 2) {
          return true;
        }
      }
    }
  }
  // Valida que en forma de pago exista check solo en credito
  validarFormaPagoCredito(): boolean {
    if (this.formapago.lregistros === undefined || this.formapago.lregistros.length === 0) {
      return false;
    }

    for (const i in this.formapago.lregistros) {
      if (this.formapago.lregistros.hasOwnProperty(i)) {
        const item: any = this.formapago
        if (!this.estaVacio(item.efectivo) && item.efectivo) {
          return false;
        }
      }
    }
    return true;
  }
}
