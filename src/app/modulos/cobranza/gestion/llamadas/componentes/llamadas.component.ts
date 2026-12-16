import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { BaseComponent } from '@cima/libreria/util/componentes/base.component';
import { AppService } from '@cima/libreria/servicios/cima-lib-app.service';
import { Consulta } from '@cima/libreria/servicios/cima-lib-dto.component';
import { SelectItem } from 'primeng/api';
import { ConsultaOperacionComponent } from '@cima/modulos/cartera/consultas/consultaoperacion/componentes/consultaOperacion.component';
import { ConsolidadoComponent } from '@cima/modulos/personas/posicioncons/submodulos/consolidado/componentes/_consolidado.component';
import { environment } from 'src/environments/environment';
import { Message } from '@cima/libreria/Message';
import { v4 as uuidv4 } from 'uuid';
import { SharedModule } from '@cima/util/shared/shared.module';
import { TimelineModule } from 'primeng/timeline';
import { ChipModule } from 'primeng/chip';

@Component({
  selector: 'app-llamadas',
  templateUrl: './llamadas.component.html',
  standalone: true,
  imports: [SharedModule, ConsultaOperacionComponent, ConsolidadoComponent, TimelineModule, ChipModule]
})
export class LlamadasComponent extends BaseComponent implements OnInit, AfterViewInit {
  public msgs: Message[];
  public msgsInfo: Message[];
  public ltipovinculacion: SelectItem[] = [{ label: '...', value: null }];
  public lmodosdepago: SelectItem[] = [{ label: '...', value: null }];
  public lresultadocobranza: SelectItem[] = [{ label: '...', value: null }];
  public lrangodias: SelectItem[] = [{ label: '...', value: null }];
  public minDate: Date | undefined;
  public maxDate: Date | undefined;
  public esCampoRequerido = true;
  private lDetallesLlamadas = [];
  public lreferencias = [{ label: '...', value: null }];
  public lreferenciasAux = [];
  public lCpersonasCredito = [];
  public lEmailGarante = [];
  public lHistorialLlamadas = [];
  public rangodiasSelecionada = null;
  public mostrarDialogoHistorial = false;
  filterIdentificacion = '';
  filterOperacion = '';
  filterNombre = '';
  lregistrosaux = [];
  _lRegFiltros = [];
  compromisoPago = false;
  diaLimiteLlamada = 28;
  columnaParaOrdenar = '';
  ordenAscendente = null;
  rutaURLWhatsapp = '';
  habilitarWhatsapp = false;
  habilitarEmail = false;
  messageWhatsappNotificacion = '';
  lrelacionescobranza = [];
  esCompromisoPagoWhasapp: boolean = false;
  messageWhatsappCompromisoPago = '';
  rutaURLWhatsappCompromisoPago = '';
  prefijo_telefono_base = '+593';

  @ViewChild(ConsultaOperacionComponent, { static: true })
  opeCar: ConsultaOperacionComponent;

  @ViewChild(ConsolidadoComponent, { static: true })
  opeVis: ConsolidadoComponent;

  public esUsuarioApoyo = false;

  public datosApoyo: any;
  public emailTitular: String;

  constructor(router: Router, appService: AppService) {
    super(router, appService, 'TcarOperacion', 'TCAROPERACION', false);
    this.componentehijo = this;
  }

  ngOnInit(): void {
    super.init();
    if (this.tran === 1024) {
      this.consultarApoyo();
    }
    this.consultarCatalogos();
    this.minDate = new Date();
    this.maxDate = new Date();
    if (this.maxDate.getDate() >= this.diaLimiteLlamada) {
      this.maxDate.setMonth(this.maxDate.getMonth() + 1);
      this.maxDate.setDate(this.diaLimiteLlamada);
    } else {
      this.maxDate.setDate(this.diaLimiteLlamada);
    }
    if (this.tran == 22) {
      this.consultar();
    }
  }

  ngAfterViewInit() {
  }

  consultar() {
    if (this.tran === 1024 && !this.esUsuarioApoyo) {
      this.mostrarMensajeNoApoyo();
      return;
    }
    if (this.tran != 22) {
      if (this.rangodiasSelecionada == null) {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'Selecione un filtro de rango de días' }];
        this.lregistros = [];
        return;
      }
    }
    this.crearDtoConsulta();
    super.consultar();
  }

  public crearDtoConsulta() {
    this.rqConsulta.CODIGOCONSULTA = "CONSULTACARTERANOTIFICACION";
    this.rqConsulta.mdatos = {};
    this.rqConsulta.mdatos.CTIPONOTIFICACION = 1; // 1 Es para consultar el listado de coperaciones para llamadas
    this.rqConsulta.grabarlog = '0';
    if (this.tran == 22) {//para el gestor de cobranzas
      this.rqConsulta.mdatos.cusuariogestor = this.appService.dtoServicios.mradicacion.cusuario;
    } else {
      if (this.tran === 1024)
        this.rqConsulta.mdatos.cusuarioejecutivo = this.datosApoyo.cusuarioapoyo;
      else
        this.rqConsulta.mdatos.cusuarioejecutivo = this.appService.dtoServicios.mradicacion.cusuario;
    }
    this.rqConsulta.mdatos.csucursal = this.appService.dtoServicios.mradicacion.csucursal;
    this.rqConsulta.mdatos.rangodias = this.rangodiasSelecionada.codigo;
  }

  public consultarApoyo() {
    const consulta = super.crearConsulta('TbpmUsuarioApoyo', 'N', 't.cusuarioapoyo', {}, {});
    consulta.addFiltroCondicion('pk.cusuario', this.appService.dtoServicios.mradicacion.cusuario, "=");
    consulta.addSubquery('TsegUsuarioDetalle', 'cpersona', 'cpersonaAsesor', 'i.pk.cusuario=t.cusuarioapoyo');
    consulta.addSubquery('TsegUsuarioDetalle', 'cpersona', 'cpersonaAsistente', 'i.pk.cusuario=t.pk.cusuario');
    this.addConsultaPorAlias('USUARIOAPOYO', consulta);
    super.consultar();
  }

  public postQuery(resp: any) {
    if (this.registro.mdatos.llamada_ncontacto == undefined) {
      this.habilitarWhatsapp = false;
    }
    if (this.registro.mdatos.cdetalleresultado != undefined && this.registro.mdatos.cdetalleresultado != '3') {
      this.habilitarWhatsapp = false;
    }
    if (resp.cod != 'OK') {
      this.lCpersonasCredito = [];
    }
    if (resp.OPERACIONESNOTIFICACION) {
      this.lregistros = resp.OPERACIONESNOTIFICACION;
      this.lregistrosaux = this.lregistros;
      this._lRegFiltros = this.lregistros;
      super.postQueryEntityBean(resp.OPERACIONESNOTIFICACION);
      this.filterTable();
      if (resp.URLWHATSAPPCOBRANZA != undefined && resp.URLWHATSAPPCOBRANZA != null) {
        this.messageWhatsappNotificacion = resp.URLWHATSAPPCOBRANZA;
        this.lrelacionescobranza = resp.LISTARELACION;
      }
      if (resp.URLWHATSAPPNOTIFICACION != undefined && resp.URLWHATSAPPNOTIFICACION != null) {
        this.messageWhatsappCompromisoPago = resp.URLWHATSAPPNOTIFICACION;
      }
      return;
    }
    if (resp.HISTORIALLLAMADAS) {
      console.log(resp.HISTORIALLLAMADAS);
      this.lHistorialLlamadas = resp.HISTORIALLLAMADAS;
      this.mostrarDialogoHistorial = true;
      return;
    }
    if (resp.COMPROMISOPAGO) {
      console.log(resp.COMPROMISOPAGO.fpromesapago);
      if (resp.COMPROMISOPAGO.fpromesapago != null) {
        var fechaHoy = new Date();
        var fechaHoy_ = fechaHoy.getFullYear() + "" + String(fechaHoy.getMonth() + 1).padStart(2, '0') + "" + String(fechaHoy.getDate()).padStart(2, '0');
        if (resp.COMPROMISOPAGO.fpromesapago > parseInt(fechaHoy_)) {
          this.compromisoPago = false;
          this.registro.mdatos.cdetalleresultado = null;
          this.msgsInfo = [{ id: uuidv4(), severity: 'info', summary: '* No se puede cambiar el compromiso de pago debido a que todavia no se ha cumplido la fecha de compromiso de pago (' + this.integerToFormatoFechaISO(resp.COMPROMISOPAGO.fpromesapago) + ')' }];
        }
      }
      return;
    }
    if (resp.TELEFONO) {
      var items = resp.TELEFONO;
      if (items.celular) {
        let telefono = items.celular + ' - ' + items.nombre + ' (TITULAR)';
        let telefonotitular = items.celular + ' - ' + items.nombre + ' (TITULAR)' + ' - ' + items.email;
        this.lreferencias.push({ label: telefono, value: telefonotitular });
      }
      if (items.email) {
        this.emailTitular = items.email;
      }
    }
    if (resp.GARANTES) {
      var items = resp.GARANTES;
      for (var i in items) {
        if (items[i]['mdatos']['ncelular']) {
          let telefono = items[i]['mdatos']['ncelular'] + ' - ' + items[i]['mdatos']['npersona'] + ' (' + items[i]['mdatos']['nrelacion'] + ')';
          let telefonogarante = items[i]['mdatos']['ncelular'] + ' - ' + items[i]['mdatos']['npersona'] + ' (' + items[i]['mdatos']['nrelacion'] + ')' + ' - ' + items[i]['mdatos']['emailgarante'];
          this.agregarListaReferencias(telefono, telefonogarante, items[i]['pk']['cpersona']);
        }
        this.lCpersonasCredito.push({ cpersona: items[i]['pk']['cpersona'], nrelacion: items[i]['mdatos']['nrelacion'] });
      }
    }
    if (resp.VINCULADOS) {
      var items = resp.VINCULADOS;
      for (var i in items) {
        if (items[i]['mdatos']['ncelular']) {
          let telefono = items[i]['mdatos']['ncelular'] + ' - ' + items[i]['mdatos']['npersona'] + ' (' + items[i]['mdatos']['nrelacion'] + ' DEL TITULAR)';
          this.agregarListaReferencias(telefono, telefono, items[i]['pk']['cpersona']);
        }
      }
    }
    if (resp.VINCULADOS_) {
      var items = resp.VINCULADOS_;
      for (var i in items) {
        var relacion = "";
        for (var j in this.lCpersonasCredito) {
          if (this.lCpersonasCredito[j]['cpersona'] == items[i]['pk']['cpersona']) {
            relacion = items[i]['mdatos']['nrelacion'] + ' DEL ' + this.lCpersonasCredito[j]['nrelacion'];
          }
        }
        if (items[i]['mdatos']['ncelular']) {
          let telefono = items[i]['mdatos']['ncelular'] + ' - ' + items[i]['mdatos']['npersona'] + ' (' + relacion + ')';
          this.agregarListaReferencias(telefono, telefono, items[i]['pk']['cpersona']);
        }
      }
    }
    if (resp.REFERENCIAS) {
      var items = resp.REFERENCIAS;
      for (var i in items) {
        let celular = items[i]['celular'];
        let nombre = items[i]['nombre'];
        let parentesto = items[i]['descripcion'] != null ? ' (' + items[i]['descripcion'] + ' DEL TITULAR)' : ' (REFERENCIA DEL TITULAR)';
        if (items[i]['telefonofijo']) {
          celular = items[i]['telefonofijo'];
        }
        let telefono = celular + ' - ' + nombre + parentesto;
        this.agregarListaReferencias(telefono, telefono, items[i]['pk']['cpersona']);
      }
    }
    if (resp.REFERENCIAS_) {
      var items = resp.REFERENCIAS_;
      for (var i in items) {
        var relacion = "--";
        for (var j in this.lCpersonasCredito) {
          if (this.lCpersonasCredito[j]['cpersona'] == items[i]['pk']['cpersona']) {
            relacion = items[i]['descripcion'] + ' DEL ' + this.lCpersonasCredito[j]['nrelacion'];
          }
        }
        let celular = items[i]['celular'];
        let nombre = items[i]['nombre'];
        let parentesto = items[i]['descripcion'] != null ? ' (' + relacion + ')' : ' ( REFERENCIA DEL ' + this.lCpersonasCredito[j]['nrelacion'] + ')';
        if (items[i]['telefonofijo']) {
          celular = items[i]['telefonofijo'];
        }
        let telefono = celular + ' - ' + nombre + parentesto;
        this.agregarListaReferencias(telefono, telefono, items[i]['pk']['cpersona']);
      }
      this.lCpersonasCredito = [];
    }
    if (resp.COBACCION) {
      var items = resp.COBACCION;
      for (var i in items) {
        if (items[i]['numerotelefonico']) {
          const nvinculacion = this.ltipovinculacion.find(elem => elem.value == items[i]['ctipovinculacion']).label;
          const strPrefijoContacto = this.armaPrefijoContacto(items[i]['prefijotelefono'], items[i]['numerotelefonico']);
          let telefono = strPrefijoContacto + ' - ' + items[i]['contacto'] + ' (' + nvinculacion + ' DEL TITULAR)';
          this.agregarListaReferencias(telefono, telefono, items[i]['pk']['cgestion']);
        }
      }
    }
    if (resp.hasOwnProperty('USUARIOAPOYO')) {
      if (resp.USUARIOAPOYO !== null) {
        this.esUsuarioApoyo = true;
        this.datosApoyo = resp.USUARIOAPOYO;
      } else {
        this.mostrarMensajeNoApoyo();
      }
    }

    if (this.lCpersonasCredito.length > 0) {
      this.consultaTelefonosPersonasRelacionadas();
      this.lreferencias.push({ label: 'OTRO CONTACTO', value: '-1' });
    }
    if (!this.lreferencias.find(elem => elem.label === 'OTRO CONTACTO')) {
      this.lreferencias.push({ label: 'OTRO CONTACTO', value: '-1' });
    }
  }

  mostrarMensajeNoApoyo() {
    this.mostrarMensajeError('EL USUARIO ' + this.appService.dtoServicios.mradicacion.cusuario + ' NO ESTÁ REGISTRADO COMO USUARIO DE APOYO PARA UN ASESOR DE CRÉDITO');
  }

  agregarListaReferencias(label: string, value: string, cpersona: string) {
    //if(this.lreferenciasAux.indexOf(cpersona) == -1){
    this.lreferencias.push({ label, value });
    this.lreferenciasAux.push(cpersona);
    //}
  }

  generaWhatsappLink(reg: any) {
    if (this.validarNumCelular(reg.mdatos.ncontacto)) {
      const contacto = this.obtenerContactoDestinoWhatsapp(reg.mdatos.ncontacto);
      this.rutaURLWhatsapp = this.messageWhatsappNotificacion
        .replace('$contacto', contacto)
        .replace('$nombre_titular', reg.npersona)
        .replace('$coperacion', reg.coperacion.substr(-2))
        .replace('$monto', reg.montocuota)
        .replace('$dias', reg.diasmorosidad);
      window.open(this.rutaURLWhatsapp, '_blank');
    } else {
      super.mostrarMensajeError('NÚMERO CELULAR NO VÁLIDO');
      return;
    }
  }

  validarNumCelular(value: string): boolean {
    let numCelular;
    var arrContactoAux = value.split('-');
    if (arrContactoAux[0].startsWith('+')) {
      var arrNumTelefono = arrContactoAux[0].split(' ');
      numCelular = arrNumTelefono[1].trim();
    } else {
      numCelular = arrContactoAux[0].trim();
    }
    //valida que el string no contenga espacios y unicamente valores numericos 
    return /^\d+$/.test(numCelular);
  }

  validarRelacionOperacion(value: string): boolean {
    if (!this.validarNumCelular(value)) {
      return false;
    }
    const tieneRelacionCobranza = this.lrelacionescobranza.some(elem => value.includes(`(${elem.toUpperCase()})`));
    if (this.registro.mdatos.cdetalleresultado != undefined && this.registro.mdatos.cdetalleresultado == '3') {
      this.esCompromisoPagoWhasapp = tieneRelacionCobranza ? true : false;
    }
    return tieneRelacionCobranza;
  }

  mostrarDialogoRegistrarLlamada(reg: any) {
    this.mostrarDialogoGenerico = true;
  }

  consultarCatalogos(): void {
    this.encerarConsultaCatalogos();
    const consTipoVinc = super.crearConsulta('TperTipoVinculacion', 'Y', 't.nombre', {}, {}, { esvinculacionfamiliar: true });
    consTipoVinc.cantidad = 100;
    const mfiltrosMetodo: any = { pk_ccatalogo: 233, activo: true };
    const consultaProf = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.nombre', null, null, mfiltrosMetodo);
    consultaProf.cantidad = 10;
    const mfiltrosResultadoCobranza: any = { pk_ccatalogo: 235, activo: true };
    const consultaResultadoCobranza = super.crearConsulta('TgenCatalogoDetalle', 'Y', 't.pk.cdetalle', null, null, mfiltrosResultadoCobranza);
    consultaResultadoCobranza.cantidad = 10;
    consultaProf.cantidad = 10;
    const mfiltrosrangodias: any = {};
    var consultarangodias = super.crearConsulta('TgenParametros', 'Y', 't.pk', null, { "pk.codigo": "in('RANGO_1_LLAMADA','RANGO_2_LLAMADA','RANGO_3_LLAMADA')" }, mfiltrosrangodias);
    // if (this.tran == 22) {
    //   consultarangodias = super.crearConsulta('TgenParametros', 'Y', 't.pk', null, { "pk.codigo": "in('RANGO_1_LLAMADA_GC','RANGO_2_LLAMADA_GC')" }, mfiltrosrangodias);
    // }
    this.addConsultaCatalogos('MODOSPAGOCOBRANZA', consultaProf, this.lmodosdepago, super.llenaListaCatalogo, 'pk.cdetalle');
    this.addConsultaCatalogos('TIPOVINFAMILIAR', consTipoVinc, this.ltipovinculacion, super.llenaListaCatalogo, 'pk');
    this.addConsultaCatalogos('RESULTADOCOBRANZA', consultaResultadoCobranza, this.lresultadocobranza, super.llenaListaCatalogo, 'pk.cdetalle');
    this.addConsultaCatalogos('RANGODIAS', consultarangodias, this.lrangodias, super.llenaListaCatalogo, 'pk');
    this.ejecutarConsultaCatalogos();
  }

  public selectRegistro(registro: any) {
    this.msgs = null;
    if (this.lreferencias.length > 1) {
      this.lreferencias = [{ label: '...', value: null }];
    }
    this.esCompromisoPagoWhasapp = false;
    this.lreferenciasAux = [];
    this.compromisoPago = false;
    super.selectRegistro(registro);
    this.lCpersonasCredito = [];
    this.consultaTelefonos();
  }

  private consultaTelefonos() {
    this.encerarConsulta();
    this.rqConsulta = {};
    const mfiltrosMetodo: any = { pk_coperacion: this.registro.coperacion };
    const consulta = super.crearConsulta('TcarOperacionPersona', 'Y', 't.pk.cpersona', null, null, mfiltrosMetodo);
    consulta.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.pk.cpersona');
    consulta.addSubquery('TperPersonaDetalle', 'celular', 'ncelular', 'i.pk.cpersona = t.pk.cpersona');
    consulta.addSubquery('TperPersonaDetalle', 'email', 'emailgarante', 'i.pk.cpersona = t.pk.cpersona');
    consulta.addSubquery('TcarRelacionPersona', 'nombre', 'nrelacion', 'i.pk=t.crelacion');
    this.addConsultaPorAlias("GARANTES", consulta);
    const mfiltrosTelefono: any = { pk_cpersona: this.registro.cpersona };
    const consultaTelefono = super.crearConsulta('TperPersonaDetalle', 'N', 't.pk.cpersona', null, null, mfiltrosTelefono);
    this.addConsultaPorAlias("TELEFONO", consultaTelefono);
    const mfiltrosVinculados: any = { pk_cpersona: this.registro.cpersona };
    const consultaVinculados = super.crearConsulta('TperVinculacionFamiliar', 'Y', 't.pk.cpersona', null, null, mfiltrosVinculados);
    consultaVinculados.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.pk.cpersonavinculada');
    consultaVinculados.addSubquery('TperPersonaDetalle', 'celular', 'ncelular', 'i.pk.cpersona = t.pk.cpersonavinculada');
    consultaVinculados.addSubquery('TperTipoVinculacion', 'nombre', 'nrelacion', 'i.pk = t.ctipovinculacion');
    this.addConsultaPorAlias("VINCULADOS", consultaVinculados);
    const mfiltrosReferenciasPersonales: any = { pk_cpersona: this.registro.cpersona };
    const consultaReferenciasPersonales = super.crearConsulta('TperReferenciaPersonales', 'Y', 't.pk.secuencia', null, null, mfiltrosReferenciasPersonales);
    this.addConsultaPorAlias("REFERENCIAS", consultaReferenciasPersonales);

    const mfiltrosCobGestionAccion: any = { pk_coperacion: this.registro.coperacion, numerotelefonico: `IS NOT NULL`, ctipovinculacion: `IS NOT NULL` };
    const consultaCobGestionAccion = super.crearConsulta('TcobGestionAccion', 'Y', 't.pk.secuencia', null, null, mfiltrosCobGestionAccion);
    this.addConsultaPorAlias("COBACCION", consultaCobGestionAccion);

    super.consultar();
  }


  private consultaTelefonosPersonasRelacionadas() {
    var cpersonas = [];
    for (var i in this.lCpersonasCredito) {
      cpersonas.push(this.lCpersonasCredito[i]['cpersona']);
    }
    console.log(cpersonas)
    if (cpersonas.length == 0) {
      return;
    }
    this.encerarConsulta();
    this.rqConsulta = {};
    const mfiltrosVinculados: any = { pk_cpersona: ' in(' + cpersonas.toString() + ')' };
    const consultaVinculados = super.crearConsulta('TperVinculacionFamiliar', 'Y', 't.pk.cpersona', null, mfiltrosVinculados);
    consultaVinculados.addSubquery('TperPersonaDetalle', 'nombre', 'npersona', 'i.pk.cpersona = t.pk.cpersonavinculada');
    consultaVinculados.addSubquery('TperPersonaDetalle', 'celular', 'ncelular', 'i.pk.cpersona = t.pk.cpersonavinculada');
    consultaVinculados.addSubquery('TperTipoVinculacion', 'nombre', 'nrelacion', 'i.pk = t.ctipovinculacion');
    this.addConsultaPorAlias("VINCULADOS_", consultaVinculados);
    const mfiltrosReferenciasPersonales: any = { pk_cpersona: ' in(' + cpersonas.toString() + ')' };
    const consultaReferenciasPersonales = super.crearConsulta('TperReferenciaPersonales', 'Y', 't.pk.secuencia', null, mfiltrosReferenciasPersonales);
    this.addConsultaPorAlias("REFERENCIAS_", consultaReferenciasPersonales);
    super.consultar();
  }




  public consultaHistorialLlamadas(reg: any) {
    this.encerarConsulta();
    this.rqConsulta.CODIGOCONSULTA = "CONSULTACARTERANOTIFICACION";
    this.rqConsulta.mdatos = { CTIPONOTIFICACION: 7, coperacion: reg.coperacion };
    this.rqConsulta.grabarlog = '0';
    super.consultar();
  }

  cambiarContacto(event: any): any {
    if (event.value == null) {
      this.habilitarWhatsapp = false;
      this.esCompromisoPagoWhasapp = false;
      return;
    }
    this.registro.mdatos.contestatitular = false;
    this.registro.mdatos.otrocontacto = false;
    this.registro.mdatos.ctipovinculacion = null;
    this.registro.mdatos.llamada_telefono = "";
    this.registro.mdatos.llamada_ncontacto = "";
    if (this.registro.mdatos.ncontacto == '-1') {
      this.registro.mdatos.otrocontacto = true;
      this.habilitarWhatsapp = false;
      this.esCompromisoPagoWhasapp = false;
      this.registro.mdatos.prefijo_telefono = this.prefijo_telefono_base;
    } else {
      var nombreAux = [];
      if (this.registro?.mdatos?.ncontacto?.label) {
        nombreAux = this.registro.mdatos.ncontacto.label.split('-');
      } else {
        for (const i in this.lreferencias) {
          if (this.lreferencias.hasOwnProperty(i)) {
            if (this.lreferencias[i].value === this.registro.mdatos.ncontacto) {
              console.log(this.lreferencias[i]);
              nombreAux = this.lreferencias[i].label.split('-');
              let datosAux = this.lreferencias[i].value.split('-');
              this.habilitarWhatsapp = this.validarRelacionOperacion(this.lreferencias[i].value);
              this.habilitarEmail = datosAux[2] ? true : false;
              break;
            }
          }
        }
      }

      if (nombreAux.length >= 2) {
        if (nombreAux[0].trim().length > 6 && nombreAux[0].trim().length <= 10) {
          this.registro.mdatos.llamada_telefono = nombreAux[0].trim();
          this.registro.mdatos.llamada_ncontacto = nombreAux[1].trim();
        } else if (nombreAux.length >= 2 && nombreAux[0].startsWith('+')) {
          var arrPrefijocontacto = nombreAux[0].split(' ');
          this.registro.mdatos.prefijo_telefono = arrPrefijocontacto[0].trim();
          this.registro.mdatos.llamada_telefono = arrPrefijocontacto[1].trim();
          this.registro.mdatos.llamada_ncontacto = nombreAux[1].trim();
        }
        else {
          this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'EL TELÉFONO DEL CONTACTO PARECE QUE NO ES CORRECTO' }];
          this.registro.mdatos.ncontacto = null;
          this.habilitarWhatsapp = false;
          this.habilitarEmail = false;
        }
        if (nombreAux[1].indexOf('TITULAR') >= 0) {
          this.registro.mdatos.contestatitular = true;
        }
      }
    }
    console.log(this.registro.mdatos.contestatitular);
  }

  cambiarTipoVinculacion(event: any): any {
    for (const i in this.ltipovinculacion) {
      if (this.ltipovinculacion.hasOwnProperty(i)) {
        if (this.ltipovinculacion[i].value === this.registro.ctipovinculacion) {
          this.registro.mdatos.ctipovinculacion = this.ltipovinculacion[i].value;
        }
      }
    }
  }

  cambiarResultadoCobranza(event: any): any {
    this.compromisoPago = false;
    this.esCompromisoPagoWhasapp = false;
    if (this.registro.mdatos.cdetalleresultado === '3') {
      this.validarCamposCompromisoPago(this.registro);
      this.compromisoPago = true;
      this.validarCompromisoPago();


    }
  }

  observacionKeyPres(event: KeyboardEvent) {
    if (!this.validarTexto(event)) {
      return false;
    }
    this.esCampoRequerido = true;
    if (this.registro.mdatos.observaciones != null) {
      if (this.registro.mdatos.observaciones.length > 15 - 2) {
        this.esCampoRequerido = false;
      }
    }
  }

  grabar(): void {
    if (this.tran === 1024 && !this.esUsuarioApoyo) {
      this.mostrarMensajeNoApoyo();
      return;
    }
    if (this.validaInformacion()) {
      return;
    }
    this.lmantenimiento = [];
    this.rqMantenimiento.ctransaccion = 11;
    this.rqMantenimiento.mdatos = this.registro;
    if (this.tran === 1024) {
      this.rqMantenimiento.mdatos.cusuarioejecutivo = this.datosApoyo.cusuarioapoyo;
      this.rqMantenimiento.mdatos.cpersonaejecutivo = this.datosApoyo.mdatos.cpersonaAsesor;
      //this.rqMantenimiento.mdatos.cusuariogestor = this.datosApoyo.pk.cusuarioapoyo;
      this.rqMantenimiento.mdatos.cpersonaejecutivogestion = this.datosApoyo.mdatos.cpersonaAsistente;
    }
    super.grabar();
  }


  validaInformacion() {
    console.log(this.registro);
    if (!this.registro.mdatos.contestatitular) {
      if (this.registro.mdatos.llamada_telefono === "") {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'SELECCIONE O INGRESE UN CONTACTO' }];
        this.mostrarDialogoGenerico = true;
        return true;
      }
    }
    if (this.registro.mdatos.ncontacto === null || this.registro.mdatos.ncontacto === undefined) {
      this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'SELECIONE EL CONTACTO' }];
      this.mostrarDialogoGenerico = true;
      return true;
    }
    if (this.registro.mdatos.cdetalleresultado === null || this.registro.mdatos.cdetalleresultado === undefined) {
      this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'SELECCIONE EL RESULTADO DE LA GESTIÓN' }];
      this.mostrarDialogoGenerico = true;
      return true;
    }
    if (this.registro.mdatos.otrocontacto) {
      if (this.registro.mdatos.llamada_telefono.length <= 5 || this.registro.mdatos.llamada_telefono.length > 10) {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'EL TELÉFONO DEL CONTACTO PARECE QUE NO ES CORRECTO' }];
        this.registro.mdatos.ncontacto = null;
        return true;
      }
      if (this.registro.mdatos.llamada_ncontacto === "") {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'INGRESE EL NOMBRE DE LA PERSONA A QUIEN LLAMÓ' }];
        this.registro.mdatos.ncontacto = null;
        return true
      }
      if (this.registro.mdatos.ctipovinculacion === null) {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'SELECCIONE EL TIPO DE VINCULACIÓN' }];
        this.registro.mdatos.ncontacto = null;
        return true;
      }
    }
    console.log(this.compromisoPago);
    if (this.compromisoPago) {
      if (this.registro.cdetalleopcionpago === null || this.registro.mdatos.cdetalleopcionpago === undefined) {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'SELECCIONE UN MODO DE PAGO' }];
        this.mostrarDialogoGenerico = true;
        return true;
      }
      if (this.registro.mdatos.fpago === null || this.registro.mdatos.fpago === undefined) {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'SELECCIONE UNA FECHA DE COMPROMISO' }];
        this.mostrarDialogoGenerico = true;
        return true;
      }
      if (this.registro.mdatos.montopago === null || this.registro.mdatos.montopago === undefined) {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'INGRESE EL MONTO' }];
        this.mostrarDialogoGenerico = true;
        return true;
      }
    } else {
      if (this.registro.observaciones === null || this.registro.mdatos.observaciones === undefined) {
        this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'EL COMENTARIO ES OBLIGATORIO SI HO HAY COMPROMISO DE PAGO' }];
        this.mostrarDialogoGenerico = true;
        return true;
      }
    }
    return false;
  }

  public postCommit(resp: any) {
    if (resp.cod == 'OK') {
      this.compromisoPago = false;
      this.mostrarDialogoGenerico = false;
      this.msgs = [{ id: uuidv4(), severity: 'success', summary: 'SE HA GUARDADO EL REGISTRO DE LA LLAMADA' }];
      this.consultar();
    } else {
      this.msgs = [{ id: uuidv4(), severity: 'error', summary: resp.msgusu }];
    }

  }


  filterTable() {
    this.columnaParaOrdenar = '';
    this.ordenAscendente = null;
    if (this.rangodiasSelecionada == null && this.tran != 22) {
      this.msgs = [{ id: uuidv4(), severity: 'error', summary: 'Selecione un filtro de rango de días' }];
      this.lregistros = [];
      return;
    }
    this.lregistros = this._lRegFiltros.filter((item) => {
      return (
        item.nidentificacion.toString().includes(this.filterIdentificacion) &&
        item.npersona.toLowerCase().includes(this.filterNombre.toLowerCase()) &&
        item.coperacion.toLowerCase().includes(this.filterOperacion.toLowerCase())
      );
    });
  }

  cambiarFiltrorangodias(event: any): any {
    this.filterNombre = "";
    this.filterIdentificacion = "";
    this.filterOperacion = "";
    this.msgs = null;
    this.encerarConsulta();
    this.consultar();
  }

  public consultaOpeCartera(reg) {
    this.opeCar.mcampos.cpersona = reg.cpersona;
    this.opeCar.mcampos.coperacion = reg.coperacion;
    this.opeCar.consultar();
    this.opeCar.mostrarDialogoGenerico = true;
    this.opeCar.esPosicionConsolidada = true;
  }
  public consultaOpeVista(reg) {
    this.opeVis.mcampos.cpersona = reg.cpersona;
    this.opeVis.mcampos.coperacion = reg.coperacion;
    this.opeVis.verCreditos = false;
    this.opeVis.verPlazo = false;
    this.opeVis.soloLectura = true;
    this.opeVis.soloAhorros = true;
    this.opeVis.consultar();
    this.opeVis.mostrarDialogoGenerico = true;
  }

  validarTexto(event: any): boolean {
    const teclaIngresada = event.key;
    const regex = /^[A-Za-záéíóúüñ\s]+$/;
    if (!regex.test(teclaIngresada)) {
      return false;
    }
    return true;
  }

  public validarCompromisoPago() {
    this.encerarConsulta();
    this.rqConsulta = {};
    var filtroCompormiso = {
      pk_coperacion: this.registro.coperacion,
      numerocuota: this.registro.numerocuota,
      resultadoccatalogo: 234,
    };
    const consulta = super.crearConsulta('TcobGestionAccion', 'N', null, null, null, filtroCompormiso);
    this.addConsultaPorAlias("COMPROMISOPAGO", consulta);
    super.consultar();
  }


  cambiarOrden(columna: string) {
    if (this.columnaParaOrdenar === columna) {
      this.ordenAscendente = !this.ordenAscendente;
    } else {
      this.ordenAscendente = true;
      this.columnaParaOrdenar = columna;
    }
    this.ordenarDatos();
  }

  ordenarDatos() {
    if (this.ordenAscendente) {
      this.lregistros.sort((a, b) => a[this.columnaParaOrdenar] > b[this.columnaParaOrdenar] ? 1 : -1);
    } else {
      this.lregistros.sort((a, b) => a[this.columnaParaOrdenar] < b[this.columnaParaOrdenar] ? 1 : -1);
    }
  }

  generaWhatsappLinkCompormisoPago(reg: any): any {
    if (this.validarNumCelular(reg.mdatos.ncontacto)) {
      const contacto = this.obtenerContactoDestinoWhatsapp(reg.mdatos.ncontacto);
      const ntipo_pago = this.lmodosdepago.find(elem => elem.value === reg.mdatos.cdetalleopcionpago);
      const fecha_pago = this.appService.integerToFormatoFecha(this.fechaToInteger(reg.mdatos.fpago));

      this.rutaURLWhatsappCompromisoPago = this.messageWhatsappCompromisoPago
        .replace('$contacto', contacto)
        .replace('$notificacion_credito', "COMPROMISO DE PAGO")
        .replace('$nombre_titular', reg.npersona)
        .replace('$tipo_pago', ntipo_pago.label)
        .replace('$coperacion', reg.coperacion.substr(-2))
        .replace('$fecha_pago', fecha_pago)
        .replace('$monto_pago', reg.mdatos.montopago);
      window.open(this.rutaURLWhatsappCompromisoPago, '_blank');
    } else {
      super.mostrarMensajeError('SOCIO NO POSEE NÚMERO CELULAR O NÚMERO NO VÁLIDO');
      return;
    }
  }

  validarCamposCompromisoPago(reg: any) {
    this.esCompromisoPagoWhasapp = true;
    if (reg.mdatos.cdetalleopcionpago == null || reg.mdatos.fpago == null || reg.mdatos.montopago == null || reg.mdatos.montopago <= 0) {
      this.esCompromisoPagoWhasapp = false;
    }
    if (!this.habilitarWhatsapp) {
      this.esCompromisoPagoWhasapp = false;
    }
  }
  armaPrefijoContacto(prefijo: string, contacto: string): string {
    let ntelefonico = '';
    if (prefijo === this.prefijo_telefono_base) {
      let strnumber = contacto.length >= 10 ? contacto.substring(1, 10) : contacto;
      ntelefonico = prefijo + ' ' + strnumber;
    }
    if (prefijo != null) {
      ntelefonico = prefijo + ' ' + contacto;
    } else {
      ntelefonico = contacto;
    }
    return ntelefonico;
  }

  agregarCaracterPorDefecto() {
    const prefijo = '+';
    if (!this.registro.mdatos.prefijo_telefono.startsWith(prefijo)) {
      this.registro.mdatos.prefijo_telefono = prefijo + this.registro.mdatos.prefijo_telefono;
    }
  }

  obtenerContactoDestinoWhatsapp(value): string {
    let numCelular;
    var arrContactoAux = value.split('-');
    var arrNumTelefono = arrContactoAux[0].split(' ');
    if (arrNumTelefono[0].startsWith('+')) {
      numCelular = arrNumTelefono[0] + arrNumTelefono[1];
    } else if (arrNumTelefono[0].length == 10 && arrContactoAux[0].startsWith('0')) {
      numCelular = this.prefijo_telefono_base + arrNumTelefono[0].slice(1);
    } else {
      numCelular = this.prefijo_telefono_base + arrNumTelefono[0];
    }
    //Devuelve numero telefonico con prefijo del pais sin el signo '+'
    return numCelular.slice(1);
  }

  notificarEmailCompromisoPago(reg: any) {
    let contactoNotificacion = reg.mdatos.ncontacto.split('-');
    const rqCMantenimiento: any = new Object();
    rqCMantenimiento.cmodulo = '12';
    rqCMantenimiento.ctransaccion = '1033';
    rqCMantenimiento.nombrepersona = contactoNotificacion[1];
    rqCMantenimiento.emailnotificacion = contactoNotificacion[2].trim();
    rqCMantenimiento.operacion = reg.coperacion.substr(-2);
    rqCMantenimiento.montocuota = reg.montocuota;
    rqCMantenimiento.diasmorosidad = reg.diasmorosidad;
    rqCMantenimiento.tiponotificacion = 1;

    this.appService.dtoServicios.ejecutarRestMantenimiento(rqCMantenimiento, { tabindex: this.tabindex, baseurl: environment.ZIMA_CORE_API })
      .subscribe(
        resp => {
          this.appService.dtoServicios.llenarMensaje(this.tabid, resp, { muestraexito: false }); // solo presenta errores.
          if (resp.cod !== 'OK' || resp.cod == 'SEG-045') {
            this.msgs = [{ id: uuidv4(), severity: 'error', summary: resp.msgusu }];
            return;
          }
          this.msgs = [{ id: uuidv4(), severity: 'success', summary: resp.msgusuInfo }];
        },
        error => {
          this.appService.dtoServicios.manejoError(this.tabid, error);
        });
  }

}
